import heroArchitectureImg from '../assets/images/hero_architecture_1795362443734.jpg';
import serviceRealEstateImg from '../assets/images/service_real_estate_1795362443079.jpg';
import serviceConstructionImg from '../assets/images/service_construction_1795362443140.jpg';
import serviceDesignBuildImg from '../assets/images/service_design_build_1795362443868.jpg';
import serviceProcurementImg from '../assets/images/service_procurement_1795362443368.jpg';
import projectVintageImg from '../assets/images/project_vintage_cover_1795363692570.jpg';
import projectParthianImg from '../assets/images/project_parthian_cover_1795363693145.jpg';
import projectRenovationImg from '../assets/images/project_renovation_cover_1795363693001.jpg';
import projectOsborneImg from '../assets/images/project_osborne_cover_1795363692639.jpg';
import projectVariegateImg from '../assets/images/project_variegate_cover_1795363692856.jpg';
import projectDangoteImg from '../assets/images/project_dangote_cover_1795363692709.jpg';

export const BUNDLED_IMAGES = {
  heroArchitecture: heroArchitectureImg,
  serviceRealEstate: serviceRealEstateImg,
  serviceConstruction: serviceConstructionImg,
  serviceDesignBuild: serviceDesignBuildImg,
  serviceProcurement: serviceProcurementImg,
  projectVintage: projectVintageImg,
  projectParthian: projectParthianImg,
  projectRenovation: projectRenovationImg,
  projectOsborne: projectOsborneImg,
  projectVariegate: projectVariegateImg,
  projectDangote: projectDangoteImg,
} as const;

const PATH_TO_BUNDLED_URL: Record<string, string> = {
  '/src/assets/images/hero_architecture_1795362443734.jpg': heroArchitectureImg,
  '/src/assets/images/service_real_estate_1795362443079.jpg': serviceRealEstateImg,
  '/src/assets/images/service_construction_1795362443140.jpg': serviceConstructionImg,
  '/src/assets/images/service_design_build_1795362443868.jpg': serviceDesignBuildImg,
  '/src/assets/images/service_procurement_1795362443368.jpg': serviceProcurementImg,
  '/src/assets/images/project_vintage_cover_1795363692570.jpg': projectVintageImg,
  '/src/assets/images/project_parthian_cover_1795363693145.jpg': projectParthianImg,
  '/src/assets/images/project_renovation_cover_1795363693001.jpg': projectRenovationImg,
  '/src/assets/images/project_osborne_cover_1795363692639.jpg': projectOsborneImg,
  '/src/assets/images/project_variegate_cover_1795363692856.jpg': projectVariegateImg,
  '/src/assets/images/project_dangote_cover_1795363692709.jpg': projectDangoteImg,
};

/**
 * Resolves any stored /src/assets/images/... path to its Vite-bundled URL so images
 * reliably load in both development and deployed production builds.
 */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (PATH_TO_BUNDLED_URL[trimmed]) {
    return PATH_TO_BUNDLED_URL[trimmed];
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (PATH_TO_BUNDLED_URL[normalized]) {
    return PATH_TO_BUNDLED_URL[normalized];
  }
  return trimmed;
}
