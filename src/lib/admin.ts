import { supabase } from "@/integrations/supabase/client";

export const MAX_UPLOAD = 10 * 1024 * 1024;
export const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon"];

export function validateImage(f: File) {
  if (!ACCEPT.includes(f.type)) return "Only JPG, PNG, WEBP, GIF, SVG or ICO images are allowed";
  if (f.size > MAX_UPLOAD) return "Image must be under 10 MB";
  return null;
}

export async function uploadImage(file: File, folder: string) {
  const err = validateImage(file);
  if (err) throw new Error(err);
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "image";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${base}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);
  return { path, url: `/media/${path}` };
}

export function pathFromUrl(url?: string | null) {
  return url?.startsWith("/media/") ? url.slice(7) : null;
}

export async function isAdmin() {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return { user: null, admin: false };
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "admin").maybeSingle();
  return { user: u.user, admin: !!data };
}
