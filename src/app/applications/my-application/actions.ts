"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { uploadRusheePhoto } from "@/lib/supabase/storage";

export type ApplicationActionState =
  | { ok: true; message: string }
  | { ok: false; error: string }
  | undefined;

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Create or update the current user's rushee application. Optionally uploads a
 * new photo to Storage. Upserts on user_id (one application per applicant).
 */
export async function saveApplicationAction(
  _prevState: ApplicationActionState,
  formData: FormData,
): Promise<ApplicationActionState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "You must be logged in." };
  }

  const fullName = String(formData.get("full_name") ?? "").trim();
  const year = String(formData.get("year") ?? "").trim();
  const major = String(formData.get("major") ?? "").trim();
  const minor = String(formData.get("minor") ?? "").trim();
  const gender = String(formData.get("gender") ?? "").trim();
  const sjsuEmail = String(formData.get("sjsu_email") ?? "").trim();
  const gradSemester = String(formData.get("grad_semester") ?? "").trim();
  const studentId = String(formData.get("student_id") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const howHeard = String(formData.get("how_heard") ?? "").trim();

  // Required-field validation (mirrors the client-side gating).
  if (!fullName) {
    return { ok: false, error: "Full name is required." };
  }
  if (!/^[^\s@]+@sjsu\.edu$/i.test(sjsuEmail)) {
    return { ok: false, error: "A valid @sjsu.edu email is required." };
  }
  if (!gradSemester) {
    return { ok: false, error: "Graduation semester is required." };
  }
  if (!studentId) {
    return { ok: false, error: "Student ID is required." };
  }
  if (!phone) {
    return { ok: false, error: "Phone number is required." };
  }
  if (!howHeard) {
    return { ok: false, error: "Please tell us how you heard about us." };
  }

  // Optional photo upload.
  let photoPath: string | undefined;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (!ALLOWED_PHOTO_TYPES.includes(photo.type)) {
      return { ok: false, error: "Photo must be a JPEG, PNG, or WebP image." };
    }
    if (photo.size > MAX_PHOTO_BYTES) {
      return { ok: false, error: "Photo must be 5 MB or smaller." };
    }
    const result = await uploadRusheePhoto(user.id, photo);
    if ("error" in result) {
      return { ok: false, error: `Photo upload failed: ${result.error}` };
    }
    photoPath = result.path;
  }

  // Build the row. Only set photo_path when a new photo was uploaded so we
  // don't clobber an existing photo on a text-only edit.
  const row: Record<string, unknown> = {
    user_id: user.id,
    full_name: fullName,
    year: year || null,
    major: major || null,
    minor: minor || null,
    gender: gender || null,
    sjsu_email: sjsuEmail,
    grad_semester: gradSemester,
    student_id: studentId,
    phone: phone,
    how_heard: howHeard,
  };
  if (photoPath) row.photo_path = photoPath;

  const { error } = await supabase
    .from("rushees")
    .upsert(row, { onConflict: "user_id" });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/applications/my-application");
  return { ok: true, message: "Application saved." };
}
