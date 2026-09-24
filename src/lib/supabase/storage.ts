import { createClient } from "@/lib/supabase/server";

export const RUSHEE_PHOTOS_BUCKET = "rushee-photos";

/** Signed URL lifetime for displaying rushee photos (seconds). */
const SIGNED_URL_TTL = 60 * 60; // 1 hour

/**
 * Upload (or replace) the current user's rushee photo. The object path is
 * prefixed with the user's id so Storage RLS ("own folder") permits it.
 * Returns the stored object path (persist this on the rushee row).
 */
export async function uploadRusheePhoto(
  userId: string,
  file: File,
): Promise<{ path: string } | { error: string }> {
  const supabase = await createClient();

  // Derive a stable extension; default to jpg.
  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase();
  const safeExt = /^[a-z0-9]+$/.test(ext) ? ext : "jpg";
  const path = `${userId}/photo.${safeExt}`;

  const { error } = await supabase.storage
    .from(RUSHEE_PHOTOS_BUCKET)
    .upload(path, file, {
      upsert: true,
      contentType: file.type || undefined,
    });

  if (error) {
    return { error: error.message };
  }
  return { path };
}

/**
 * Generate a short-lived signed URL to display a rushee photo. Returns null if
 * there is no photo or the URL could not be created.
 */
export async function getRusheePhotoUrl(
  photoPath: string | null | undefined,
): Promise<string | null> {
  if (!photoPath) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(RUSHEE_PHOTOS_BUCKET)
    .createSignedUrl(photoPath, SIGNED_URL_TTL);

  if (error || !data) return null;
  return data.signedUrl;
}

/**
 * Batch-generate signed URLs for many photo paths at once. Returns a map from
 * object path -> signed URL (missing/failed entries are omitted).
 */
export async function getRusheePhotoUrls(
  photoPaths: (string | null | undefined)[],
): Promise<Record<string, string>> {
  const paths = photoPaths.filter(
    (p): p is string => typeof p === "string" && p.length > 0,
  );
  if (paths.length === 0) return {};

  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(RUSHEE_PHOTOS_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL);

  if (error || !data) return {};

  const map: Record<string, string> = {};
  for (const entry of data) {
    if (entry.signedUrl && entry.path) {
      map[entry.path] = entry.signedUrl;
    }
  }
  return map;
}
