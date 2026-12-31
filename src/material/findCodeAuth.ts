import { supabase, isSupabaseConfigured } from '../supabase/config';

/**
 * Supabase Storage configuration for Find a code.
 * Only this Supabase Auth user UUID sees the upload button in Find a code.
 * Real access control must also be enforced via Supabase Storage RLS policies.
 */
export const STORAGE_BUCKET = 'materials';
export const STORAGE_PATH = 'list.xlsx';
export const ADMIN_UPLOAD_UID = '501fc2c0-6586-4d23-b633-e2a7f5e5c8a7';
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export interface FindCodeUser {
  id: string;
  email: string;
}

export interface RemoteFileMeta {
  found: boolean;
  name: string;
  updatedAt: string;
  size: number | null;
}

type AuthChangeCallback = (user: FindCodeUser | null) => void;

const listeners = new Set<AuthChangeCallback>();

function toFindUser(user: { id: string; email?: string | null } | null | undefined): FindCodeUser | null {
  if (!user || !user.id) return null;
  return {
    id: user.id,
    email: user.email || '',
  };
}

function notifyListeners(user: FindCodeUser | null): void {
  listeners.forEach((cb) => {
    try {
      cb(user);
    } catch {
      // Ignore listener errors so other listeners still run.
    }
  });
}

if (isSupabaseConfigured) {
  supabase.auth.onAuthStateChange((_event, session) => {
    notifyListeners(toFindUser(session?.user));
  });
}

export function isConfigured(): boolean {
  return isSupabaseConfigured;
}

export function canUpload(user: FindCodeUser | null): boolean {
  return Boolean(user && user.id && user.id === ADMIN_UPLOAD_UID);
}

export function onAuthChange(cb: AuthChangeCallback): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export async function getCurrentUser(): Promise<FindCodeUser | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) return null;
  return toFindUser(data.session.user);
}

export async function signIn(email: string, password: string): Promise<FindCodeUser> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase keys are missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to log in.');
  }
  const cleanEmail = String(email || '').trim();
  const cleanPassword = String(password || '');
  if (!cleanEmail || !cleanPassword) {
    throw new Error('Enter both your email and password.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password: cleanPassword,
  });
  if (error) {
    throw new Error(error.message || 'Sign in failed. Check your email and password.');
  }
  const user = toFindUser(data.user);
  if (!user) {
    throw new Error('Sign in did not return a user session.');
  }
  return user;
}

export async function signOut(): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message || 'Could not log out.');
  }
}

function splitFolderAndFile(path: string): { folder: string; fileName: string } {
  const clean = String(path || '').replace(/^\/+/, '');
  const idx = clean.lastIndexOf('/');
  if (idx === -1) return { folder: '', fileName: clean };
  return {
    folder: clean.slice(0, idx),
    fileName: clean.slice(idx + 1),
  };
}

export async function getRemoteFileMeta(): Promise<RemoteFileMeta> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase keys are missing.');
  }
  const { folder, fileName } = splitFolderAndFile(STORAGE_PATH);
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .list(folder, { search: fileName, limit: 20 });

  if (error) {
    throw new Error(error.message || 'Could not check online file status.');
  }
  const match = Array.isArray(data)
    ? data.find((item) => item && item.name === fileName)
    : undefined;

  if (!match) {
    return {
      found: false,
      name: fileName,
      updatedAt: '',
      size: null,
    };
  }

  const sizeRaw = match.metadata && typeof match.metadata.size === 'number'
    ? match.metadata.size
    : null;

  return {
    found: true,
    name: match.name,
    updatedAt: match.updated_at || match.created_at || match.last_accessed_at || '',
    size: sizeRaw,
  };
}

export async function downloadListFile(): Promise<ArrayBuffer> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase keys are missing.');
  }
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .download(STORAGE_PATH);

  if (error || !data) {
    throw new Error((error && error.message) || 'Could not download the Excel list from Storage.');
  }
  return await data.arrayBuffer();
}

export async function uploadListFile(file: File): Promise<RemoteFileMeta> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase keys are missing.');
  }
  const user = await getCurrentUser();
  if (!canUpload(user)) {
    throw new Error('Only the authorized user can upload or replace the list.');
  }
  if (!file) {
    throw new Error('No file selected.');
  }
  const lowerName = String(file.name || '').toLowerCase();
  if (!lowerName.endsWith('.xlsx')) {
    throw new Error('Please choose an .xlsx Excel file.');
  }
  if (file.size <= 0) {
    throw new Error('Selected file is empty.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File is too large (max 25 MB).');
  }

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(STORAGE_PATH, file, {
      upsert: true,
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

  if (error) {
    throw new Error(error.message || 'Could not upload the Excel file.');
  }

  try {
    return await getRemoteFileMeta();
  } catch {
    const { fileName } = splitFolderAndFile(STORAGE_PATH);
    return {
      found: true,
      name: fileName,
      updatedAt: new Date().toISOString(),
      size: file.size,
    };
  }
}

export interface FindCodeAuthAPI {
  STORAGE_BUCKET: string;
  STORAGE_PATH: string;
  ADMIN_UPLOAD_UID: string;
  isConfigured: () => boolean;
  canUpload: (user: FindCodeUser | null) => boolean;
  onAuthChange: (cb: AuthChangeCallback) => () => void;
  getCurrentUser: () => Promise<FindCodeUser | null>;
  signIn: (email: string, password: string) => Promise<FindCodeUser>;
  signOut: () => Promise<void>;
  getRemoteFileMeta: () => Promise<RemoteFileMeta>;
  downloadListFile: () => Promise<ArrayBuffer>;
  uploadListFile: (file: File) => Promise<RemoteFileMeta>;
}

const api: FindCodeAuthAPI = {
  STORAGE_BUCKET,
  STORAGE_PATH,
  ADMIN_UPLOAD_UID,
  isConfigured,
  canUpload,
  onAuthChange,
  getCurrentUser,
  signIn,
  signOut,
  getRemoteFileMeta,
  downloadListFile,
  uploadListFile,
};

declare global {
  interface Window {
    QSFindCodeAuth?: FindCodeAuthAPI;
  }
}

if (typeof window !== 'undefined') {
  window.QSFindCodeAuth = api;
  window.dispatchEvent(new CustomEvent('qs-find-auth-ready'));
}

export default api;
