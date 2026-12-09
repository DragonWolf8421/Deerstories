import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  compressImageToBlob,
  normalizeStudioContent,
  type StudioContent,
} from './studioStore';

function cleanEnvValue(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/^["']+|["']+$/g, '').trim();
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const SUPABASE_URL = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL);
const SUPABASE_ANON_KEY = cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const ADMIN_EMAIL = (
  cleanEnvValue(import.meta.env.VITE_ADMIN_EMAIL) || 'HARIKRISHNAN7M@gmail.com'
).toLowerCase();

export const supabaseConfigError: string | null =
  SUPABASE_URL && !isValidHttpUrl(SUPABASE_URL)
    ? 'VITE_SUPABASE_URL must be a full https://...supabase.co URL (check that URL and ANON KEY were not swapped).'
    : null;

export const isSupabaseConfigured = Boolean(
  isValidHttpUrl(SUPABASE_URL) && SUPABASE_ANON_KEY
);

let clientInstance: SupabaseClient | null = null;
if (isSupabaseConfigured) {
  try {
    clientInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  } catch {
    clientInstance = null;
  }
}

export const supabase: SupabaseClient | null = clientInstance;

const CONTENT_TABLE = 'studio_content';
const CONTENT_ROW_ID = 'main';
const STORAGE_BUCKET = 'studio-media';

export async function fetchRemoteStudioContent(): Promise<StudioContent | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(CONTENT_TABLE)
    .select('hero, services, gallery, updated_at')
    .eq('id', CONTENT_ROW_ID)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return normalizeStudioContent({
    hero: data.hero,
    services: data.services,
    gallery: data.gallery,
    updatedAt: data.updated_at,
  });
}

export async function saveRemoteStudioContent(content: StudioContent): Promise<StudioContent> {
  if (!supabase) {
    throw new Error('Supabase is not configured yet.');
  }

  const timestamp = new Date().toISOString();
  const payload = {
    id: CONTENT_ROW_ID,
    hero: content.hero,
    services: content.services,
    gallery: content.gallery,
    updated_at: timestamp,
  };

  const { error } = await supabase.from(CONTENT_TABLE).upsert(payload, { onConflict: 'id' });
  if (error) {
    throw new Error(error.message || 'Could not save changes to Supabase.');
  }

  return {
    ...content,
    updatedAt: timestamp,
  };
}

export function subscribeToStudioContent(
  onUpdate: (content: StudioContent) => void
): () => void {
  if (!supabase) {
    return () => {};
  }

  const channel = supabase
    .channel('deer-stories-studio-content')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: CONTENT_TABLE,
        filter: `id=eq.${CONTENT_ROW_ID}`,
      },
      (payload) => {
        const record = payload.new as
          | { hero?: unknown; services?: unknown; gallery?: unknown; updated_at?: unknown }
          | undefined;
        if (!record) return;
        const normalized = normalizeStudioContent({
          hero: record.hero,
          services: record.services,
          gallery: record.gallery,
          updatedAt: record.updated_at,
        });
        if (normalized) {
          onUpdate(normalized);
        }
      }
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function uploadStudioImage(
  file: File,
  folder: 'hero' | 'services' | 'gallery'
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase Storage is not configured yet.');
  }

  const { blob, ext, mimeType } = await compressImageToBlob(file);
  const randomId =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const objectPath = `${folder}/${Date.now()}-${randomId}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(objectPath, blob, {
      contentType: mimeType,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Image upload failed. Verify your 2FA session.');
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath);
  if (!data?.publicUrl) {
    throw new Error('Upload succeeded, but could not generate public image URL.');
  }
  return data.publicUrl;
}
