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

function normalizeSupabaseUrl(raw: unknown): string {
  const cleaned = cleanEnvValue(raw);
  if (!cleaned) return '';
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    // If user copied the Supabase Dashboard URL (https://supabase.com/dashboard/project/<ref>/...)
    const dashboardMatch = parsed.pathname.match(/^\/dashboard\/project\/([a-z0-9-]+)/i);
    if (
      (parsed.hostname === 'supabase.com' || parsed.hostname === 'app.supabase.com') &&
      dashboardMatch?.[1]
    ) {
      return `https://${dashboardMatch[1]}.supabase.co`;
    }
    // Strip any accidental /rest/v1, /auth/v1, or trailing path from *.supabase.co
    if (parsed.hostname.endsWith('.supabase.co')) {
      return `${parsed.protocol}//${parsed.hostname}`;
    }
    return `${parsed.protocol}//${parsed.host}${parsed.pathname.replace(/\/+$/, '')}`;
  } catch {
    return '';
  }
}

const RAW_SUPABASE_URL = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL);
const SUPABASE_URL = normalizeSupabaseUrl(RAW_SUPABASE_URL);
const SUPABASE_ANON_KEY = cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);

const RAW_ADMIN_EMAIL = cleanEnvValue(import.meta.env.VITE_ADMIN_EMAIL);
export const ADMIN_EMAIL = (
  RAW_ADMIN_EMAIL.includes('@') ? RAW_ADMIN_EMAIL : 'harikrishnan7m@gmail.com'
).toLowerCase();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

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

export type RemoteStudioFetchResult =
  | { status: 'ok'; content: StudioContent }
  | { status: 'empty' }
  | { status: 'error' }
  | { status: 'unconfigured' };

export async function fetchRemoteStudioContent(): Promise<RemoteStudioFetchResult> {
  if (!supabase) return { status: 'unconfigured' };

  try {
    const { data, error } = await supabase
      .from(CONTENT_TABLE)
      .select('hero, services, gallery, updated_at')
      .eq('id', CONTENT_ROW_ID)
      .maybeSingle();

    if (error) {
      return { status: 'error' };
    }

    if (!data) {
      return { status: 'empty' };
    }

    const normalized = normalizeStudioContent({
      hero: data.hero,
      services: data.services,
      gallery: data.gallery,
      updatedAt: data.updated_at,
    });

    if (!normalized) {
      return { status: 'empty' };
    }

    return { status: 'ok', content: normalized };
  } catch {
    return { status: 'error' };
  }
}

export async function saveRemoteStudioContent(content: StudioContent): Promise<StudioContent> {
  if (!supabase) {
    throw new Error('Studio storage is not configured yet.');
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
    throw new Error(error.message || 'Could not save changes.');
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
    throw new Error('Media storage is not configured yet.');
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
