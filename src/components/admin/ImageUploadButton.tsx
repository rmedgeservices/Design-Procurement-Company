import React, { useRef, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';

interface ImageUploadButtonProps {
  label?: string;
  multiple?: boolean;
  getAuthHeaders: () => Promise<Record<string, string>>;
  onUploaded: (url: string) => void | Promise<void>;
  onError?: (message: string) => void;
}

export function ImageUploadButton({
  label = 'Upload Image',
  multiple = false,
  getAuthHeaders,
  onUploaded,
  onError,
}: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const headers = await getAuthHeaders();
      for (const file of Array.from(files)) {
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`"${file.name}" exceeds the 5MB upload limit.`);
        }
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers,
          body: formData,
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Upload failed.');
        }
        await onUploaded(json.url);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Image upload failed.';
      if (onError) onError(msg);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        multiple={multiple}
        onChange={handleFiles}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#101820] text-white hover:bg-[#159CC4] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
      >
        {uploading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Upload className="w-3.5 h-3.5" />
        )}
        <span>{uploading ? 'Uploading...' : label}</span>
      </button>
    </>
  );
}
