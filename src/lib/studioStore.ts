import {
  GALLERY_ITEMS,
  SERVICES,
  type GalleryItem,
  type ServiceOffering,
} from '../data/studioData';

export interface HeroMediaConfig {
  image: string;
  imageAlt: string;
  objectPosition: string;
  featuredLabel: string;
  featuredTitle: string;
}

export interface StudioContent {
  hero: HeroMediaConfig;
  services: ServiceOffering[];
  gallery: GalleryItem[];
  updatedAt: string;
}

export const DEFAULT_STUDIO_CONTENT: StudioContent = {
  hero: {
    image: '/src/assets/images/kerala_wedding_hero_1796748334011.jpg',
    imageAlt:
      'Kerala bride in ivory gold kasavu saree and groom laughing beneath carved teakwood courtyard arches',
    objectPosition: '50% 25%',
    featuredLabel: 'Featured Story · Fort Kochi',
    featuredTitle: 'Devika & Arjun — Heritage Courtyard Muhurtham',
  },
  services: SERVICES,
  gallery: GALLERY_ITEMS,
  updatedAt: new Date(0).toISOString(),
};

const STUDIO_CACHE_KEY = 'deer_stories_studio_media_cache_v1';

interface CachedStudioPayload {
  version: string;
  content: StudioContent;
}

export function readCachedStudioContent(): StudioContent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STUDIO_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedStudioPayload>;
    if (!parsed || typeof parsed.version !== 'string' || !parsed.content) {
      return null;
    }
    const normalized = normalizeStudioContent(parsed.content);
    if (!normalized || normalized.updatedAt === DEFAULT_STUDIO_CONTENT.updatedAt) {
      return null;
    }
    return normalized;
  } catch {
    return null;
  }
}

export function writeCachedStudioContent(content: StudioContent): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: CachedStudioPayload = {
      version: content.updatedAt || new Date().toISOString(),
      content,
    };
    window.localStorage.setItem(STUDIO_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private browsing restrictions
  }
}

export function preloadImageUrl(url: string, injectHeadPreload = false): Promise<void> {
  if (typeof window === 'undefined' || !url || !isSafeImageUrl(url)) {
    return Promise.resolve();
  }

  if (injectHeadPreload && typeof document !== 'undefined') {
    const existing = document.head.querySelector<HTMLLinkElement>('link[data-deer-hero-preload]');
    if (existing) {
      if (existing.href !== url) {
        existing.href = url;
      }
    } else {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = url;
      link.setAttribute('fetchpriority', 'high');
      link.setAttribute('data-deer-hero-preload', 'true');
      document.head.appendChild(link);
    }
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';

    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };

    const timeoutId = window.setTimeout(finish, 4000);

    img.onload = () => {
      window.clearTimeout(timeoutId);
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };

    img.onerror = () => {
      window.clearTimeout(timeoutId);
      finish();
    };

    img.src = url;
    if (img.complete && img.naturalWidth > 0) {
      window.clearTimeout(timeoutId);
      finish();
    }
  });
}

export function isSafeImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeStudioContent(raw: unknown): StudioContent | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<StudioContent>;
  if (
    !candidate.hero ||
    !Array.isArray(candidate.services) ||
    !Array.isArray(candidate.gallery)
  ) {
    return null;
  }

  return {
    hero: {
      ...DEFAULT_STUDIO_CONTENT.hero,
      ...candidate.hero,
    },
    services: candidate.services.length > 0 ? candidate.services : DEFAULT_STUDIO_CONTENT.services,
    gallery: candidate.gallery.length > 0 ? candidate.gallery : DEFAULT_STUDIO_CONTENT.gallery,
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : new Date().toISOString(),
  };
}

export const MAX_PHOTO_UPLOAD_MB = 30;
export const MAX_PHOTO_UPLOAD_BYTES = MAX_PHOTO_UPLOAD_MB * 1024 * 1024;

export async function compressImageToBlob(
  file: File,
  maxDimension = 1800,
  quality = 0.86
): Promise<{ blob: Blob; ext: string; mimeType: string }> {
  const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
  if (!allowedTypes.has(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP photograph.');
  }
  if (file.size > MAX_PHOTO_UPLOAD_BYTES) {
    throw new Error(`Image is larger than ${MAX_PHOTO_UPLOAD_MB} MB. Please select a smaller file.`);
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode this image file.'));
    };

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Browser canvas unavailable for image optimization.'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (webpBlob) => {
          if (webpBlob && webpBlob.type === 'image/webp') {
            resolve({ blob: webpBlob, ext: 'webp', mimeType: 'image/webp' });
            return;
          }
          canvas.toBlob(
            (jpegBlob) => {
              if (!jpegBlob) {
                reject(new Error('Failed to optimize photograph.'));
                return;
              }
              resolve({ blob: jpegBlob, ext: 'jpg', mimeType: 'image/jpeg' });
            },
            'image/jpeg',
            quality
          );
        },
        'image/webp',
        quality
      );
    };

    img.src = objectUrl;
  });
}
