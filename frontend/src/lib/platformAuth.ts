/**
 * Session helpers for the ORBIS Competency Platform (the /api/core/ login),
 * kept separate from the student profile picker and the teacher portal.
 */

export interface PlatformProfile {
  id: number;
  username: string;
  role: 'learner' | 'trainer' | 'admin';
  department?: string;
  preferred_language?: string;
  assigned_role?: number | null;
  assigned_role_name?: string | null;
}

const STORAGE_KEY = 'user_profile';

/** Frontend routes that belong to the competency platform. */
export const PLATFORM_ROUTE_PREFIXES = [
  '/dashboard-learner',
  '/dashboard-admin',
  '/catalog',
  '/pathways',
  '/assistant',
  '/virtual-lab',
  '/content-studio',
  '/edge',
];

/** API paths (relative to /api/) that need a platform session. */
export const PLATFORM_API_PREFIXES = [
  'core/me',
  'catalog/',
  'pathways/',
  'content/',
  'assistant/',
  'analytics/',
  'virtual_lab/',
  'edge/',
];

export function isPlatformRoute(pathname: string): boolean {
  return PLATFORM_ROUTE_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

export function getPlatformProfile(): PlatformProfile | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PlatformProfile;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function setPlatformProfile(profile: PlatformProfile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export function clearPlatformProfile(): void {
  localStorage.removeItem(STORAGE_KEY);
}
