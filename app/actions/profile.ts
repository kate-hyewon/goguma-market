"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ProfileResult = { error: string } | undefined;

const AVATAR_BUCKET = "avatars";
const MAX_AVATAR_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_BIO_LENGTH = 60;

// ── 한 줄 자기소개 저장 ───────────────────────────────────────────
export async function updateBio(
  _prev: ProfileResult,
  formData: FormData,
): Promise<ProfileResult> {
  const bio = String(formData.get("bio") ?? "").trim();
  if (bio.length > MAX_BIO_LENGTH) return { error: `자기소개는 ${MAX_BIO_LENGTH}자 이내로 입력해 주세요.` };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요해요." };

  const { error } = await supabase
    .from("profiles")
    .update({ bio: bio || null })
    .eq("id", user.id);

  if (error) return { error: "자기소개 저장에 실패했어요. 다시 시도해 주세요." };

  revalidatePath("/mypage");
  revalidatePath(`/users/${user.id}`);
}

// ── 프로필 사진 업로드 (기존 사진은 교체되며 스토리지에서도 삭제됨) ──────
export async function uploadAvatar(
  _prev: ProfileResult,
  formData: FormData,
): Promise<ProfileResult> {
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) return { error: "사진을 선택해 주세요." };
  if (!file.type.startsWith("image/")) return { error: "이미지 파일만 올릴 수 있어요." };
  if (file.size > MAX_AVATAR_SIZE) return { error: "사진은 5MB 이하로 올려 주세요." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요해요." };

  const { data: existing } = await supabase
    .from("profiles")
    .select("avatar_path")
    .eq("id", user.id)
    .single();

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${user.id}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, file, { contentType: file.type });
  if (uploadError) return { error: "사진 업로드에 실패했어요. 다시 시도해 주세요." };

  const { data: { publicUrl } } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: publicUrl, avatar_path: path })
    .eq("id", user.id);
  if (updateError) return { error: "프로필 저장에 실패했어요. 다시 시도해 주세요." };

  if (existing?.avatar_path) {
    await supabase.storage.from(AVATAR_BUCKET).remove([existing.avatar_path]);
  }

  revalidatePath("/mypage");
  revalidatePath(`/users/${user.id}`);
}
