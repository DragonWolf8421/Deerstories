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
    objectPosition: 'center 65%',
    featuredLabel: 'Featured Story · Fort Kochi',
    featuredTitle: 'Devika & Arjun — Heritage Courtyard Muhurtham',
  },
  services: SERVICES,
  gallery: GALLERY_ITEMS,
  updatedAt: new Date(0).toISOString(),
};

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

export async function compressImageToBlob(
  file: File,
  maxDimension = 1800,
  quality = 0.86
): Promise<{ blob: Blob; ext: string; mimeType: string }> {
  const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
  if (!allowedTypes.has(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP photograph.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Image is larger than 15 MB. Please select a smaller file.');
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
