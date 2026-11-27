import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { adminAuth } from './firebase-admin.ts';
import { db } from '../db/index.ts';
import { adminUsers } from '../db/schema.ts';

export interface AdminIdentity {
  id: number;
  email: string;
  name: string;
  role: string;
  uid?: string | null;
  authMethod: 'firebase' | 'session';
}

export interface AdminAuthRequest extends Request {
  admin?: AdminIdentity;
}

const SESSION_COOKIE_NAME = 'dp_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// Use explicit SESSION_SECRET in production; fallback to ephemeral per-process secret in dev
const PROCESS_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
function getSessionSecret(): string {
  return process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : PROCESS_FALLBACK_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

export function createSessionToken(payload: { id: number; email: string; name: string; role: string }): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const data = JSON.stringify({ ...payload, exp });
  const encoded = Buffer.from(data, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string
): { id: number; email: string; name: string; role: string; exp: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!decoded.exp || Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function parseCookie(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

export function setSessionCookie(res: Response, token: string, isSecure: boolean) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    isSecure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isSecure) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res: Response, isSecure: boolean) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    isSecure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isSecure) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function getAllowedAdminEmails(): string[] {
  const envEmails = (process.env.ADMIN_ALLOWED_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const defaults = ['info@dpc.ng', 'rmedgeservices@gmail.com'];
  return Array.from(new Set([...defaults, ...envEmails]));
}

// Simple in-memory rate limiter for login and public form submissions
interface RateRecord {
  count: number;
  resetAt: number;
}
const rateBuckets = new Map<string, RateRecord>();

export function checkRateLimit(key: string, maxAttempts: number, windowMs: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = rateBuckets.get(key);
  if (!existing || now > existing.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((existing.resetAt - now) / 1000),
    };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export async function requireAdminAuth(req: AdminAuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const cookieToken = parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);

  // 1. Try HMAC session token (from Bearer or HttpOnly cookie)
  const candidateSessionToken = bearerToken || cookieToken;
  if (candidateSessionToken && candidateSessionToken.split('.').length === 2) {
    const verified = verifySessionToken(candidateSessionToken);
    if (verified) {
      try {
        const [adminRow] = await db
          .select()
          .from(adminUsers)
          .where(eq(adminUsers.email, verified.email.toLowerCase()))
          .limit(1);
        if (adminRow) {
          req.admin = {
            id: adminRow.id,
            email: adminRow.email,
            name: adminRow.name,
            role: adminRow.role,
            uid: adminRow.uid,
            authMethod: 'session',
          };
          return next();
        }
      } catch (err) {
        console.error('Admin lookup error:', err);
        return res.status(500).json({ error: 'Authentication verification failed.' });
      }
    }
  }

  // 2. Try Firebase ID token (from Bearer header)
  if (bearerToken && bearerToken.split('.').length === 3) {
    try {
      const decoded = await adminAuth.verifyIdToken(bearerToken);
      const email = decoded.email?.toLowerCase();
      if (!email) {
        return res.status(403).json({ error: 'Forbidden: Account lacks verified email.' });
      }

      const allowedEmails = getAllowedAdminEmails();
      const [existingAdmin] = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.email, email))
        .limit(1);

      if (!existingAdmin && !allowedEmails.includes(email)) {
        return res.status(403).json({ error: 'Forbidden: Account is not an authorized administrator.' });
      }

      const [synced] = await db
        .insert(adminUsers)
        .values({
          uid: decoded.uid,
          email,
          name: decoded.name || 'Administrator',
          role: 'admin',
          lastLoginAt: new Date(),
        })
        .onConflictDoUpdate({
          target: adminUsers.email,
          set: {
            uid: decoded.uid,
            lastLoginAt: new Date(),
          },
        })
        .returning();

      req.admin = {
        id: synced.id,
        email: synced.email,
        name: synced.name,
        role: synced.role,
        uid: synced.uid,
        authMethod: 'firebase',
      };
      return next();
    } catch (err) {
      console.error('Firebase token verification error:', err);
      return res.status(401).json({ error: 'Unauthorized: Invalid or expired authentication token.' });
    }
  }

  return res.status(401).json({ error: 'Unauthorized: Administrator sign-in required.' });
}
