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

const DB_NAME = 'deer_stories_studio_db';
const STORE_NAME = 'studio_state';
const CONTENT_KEY = 'custom_content_v1';
const PIN_STORAGE_KEY = 'deer_stories_admin_pin_v1';

export const DEFAULT_ADMIN_PIN = '2026';

export const DEFAULT_STUDIO_CONTENT: StudioContent = {
  hero: {
    image: '/src/assets/images/kerala_wedding_hero_1796748334011.jpg',
    imageAlt:
      'Kerala bride in ivory gold kasavu saree and groom laughing beneath carved teakwood courtyard arches',
    objectPosition: 'center 25%',
    featuredLabel: 'Featured Story · Fort Kochi',
    featuredTitle: 'Devika & Arjun — Heritage Courtyard Muhurtham',
  },
  services: SERVICES,
  gallery: GALLERY_ITEMS,
  updatedAt: new Date(0).toISOString(),
};

function openStudioDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open studio database'));
  });
}

export async function loadLocalDraftContent(): Promise<StudioContent | null> {
  try {
    const db = await openStudioDB();
    return await new Promise<StudioContent | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(CONTENT_KEY);
      req.onsuccess = () => resolve((req.result as StudioContent | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveLocalDraftContent(content: StudioContent): Promise<void> {
  const db = await openStudioDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put({ ...content, updatedAt: new Date().toISOString() }, CONTENT_KEY);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function clearLocalDraftContent(): Promise<void> {
  try {
    const db = await openStudioDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(CONTENT_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore cleanup error if IndexedDB is unavailable
  }
}

export async function loadPublishedContent(): Promise<StudioContent | null> {
  try {
    const response = await fetch('/studio-content.json', { cache: 'no-store' });
    if (!response.ok) return null;
    const parsed = (await response.json()) as Partial<StudioContent>;
    if (!parsed || !parsed.hero || !Array.isArray(parsed.services) || !Array.isArray(parsed.gallery)) {
      return null;
    }
    return {
      hero: { ...DEFAULT_STUDIO_CONTENT.hero, ...parsed.hero },
      services: parsed.services,
      gallery: parsed.gallery,
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function getStoredAdminPin(): string {
  try {
    return window.localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_ADMIN_PIN;
  } catch {
    return DEFAULT_ADMIN_PIN;
  }
}

export function setStoredAdminPin(newPin: string): void {
  try {
    window.localStorage.setItem(PIN_STORAGE_KEY, newPin.trim());
  } catch {
    // Ignore storage error
  }
}

export async function compressImageFile(file: File, maxDimension = 1600, quality = 0.84): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select an image file (JPG, PNG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid or unsupported image format.'));
      img.onload = () => {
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

        const webpData = canvas.toDataURL('image/webp', quality);
        if (webpData.startsWith('data:image/webp')) {
          resolve(webpData);
        } else {
          resolve(canvas.toDataURL('image/jpeg', quality));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function downloadStudioConfigJson(content: StudioContent): void {
  const payload = JSON.stringify(
    { ...content, updatedAt: new Date().toISOString() },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'studio-content.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
