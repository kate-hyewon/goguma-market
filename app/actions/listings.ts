"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";

export type ListingResult = { error: string } | undefined;

const STORAGE_BUCKET = "listing-images";
const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function parseForm(formData: FormData) {
  const title    = String(formData.get("title")       ?? "").trim();
  const desc     = String(formData.get("description") ?? "").trim();
  const priceRaw = String(formData.get("price")       ?? "").replace(/,/g, "");
  const price    = parseInt(priceRaw, 10);
  const category = String(formData.get("category")    ?? "기타");
  const location = String(formData.get("location")    ?? "").trim();
  return { title, desc, priceRaw, price, category, location };
}

function validateForm({ title, priceRaw, price }: ReturnType<typeof parseForm>): string | null {
  if (!title)                               return "제목을 입력해 주세요.";
  if (!priceRaw || isNaN(price) || price < 0) return "올바른 가격을 입력해 주세요.";
  return null;
}

// formData의 "images" 필드에서 실제로 선택된 이미지 파일만 골라낸다.
// (파일을 선택하지 않으면 빈 File이 하나 들어오므로 size로 걸러낸다)
function extractImageFiles(formData: FormData): File[] {
  return formData
    .getAll("images")
    .filter((v): v is File => v instanceof File && v.size > 0);
}

function validateImageFiles(files: File[], existingCount: number): string | null {
  if (existingCount + files.length > MAX_IMAGES) {
    return `사진은 최대 ${MAX_IMAGES}장까지 올릴 수 있어요.`;
  }
  for (const file of files) {
    if (!file.type.startsWith("image/")) return "이미지 파일만 올릴 수 있어요.";
    if (file.size > MAX_FILE_SIZE)        return "사진은 한 장당 5MB 이하로 올려 주세요.";
  }
  return null;
}

// 선택된 파일들을 스토리지에 올리고, listing_images 테이블에 기록한다.
async function uploadListingImages(
  supabase: SupabaseClient,
  userId: string,
  listingId: string,
  files: File[],
): Promise<string | null> {
  for (const file of files) {
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${userId}/${listingId}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, file, { contentType: file.type });
    if (uploadError) return "사진 업로드에 실패했어요. 다시 시도해 주세요.";

    const { data: { publicUrl } } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(path);

    const { error: insertError } = await supabase.from("listing_images").insert({
      listing_id: listingId,
      url: publicUrl,
      path,
    });
    if (insertError) return "사진 정보 저장에 실패했어요. 다시 시도해 주세요.";
  }
  return null;
}

// 판매글에 달린 사진들을 스토리지와 DB에서 모두 지운다.
async function deleteListingImagesByPath(
  supabase: SupabaseClient,
  paths: string[],
): Promise<void> {
  if (paths.length === 0) return;
  await supabase.storage.from(STORAGE_BUCKET).remove(paths);
}

// ── 판매글 등록 ───────────────────────────────────────────────
export async function createListing(
  _prev: ListingResult,
  formData: FormData,
): Promise<ListingResult> {
  const parsed = parseForm(formData);
  const err = validateForm(parsed);
  if (err) return { error: err };

  const images = extractImageFiles(formData);
  const imageErr = validateImageFiles(images, 0);
  if (imageErr) return { error: imageErr };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요해요." };

  const { data: listing, error } = await supabase
    .from("listings")
    .insert({
      user_id:     user.id,
      title:       parsed.title,
      description: parsed.desc || null,
      price:       parsed.price,
      category:    parsed.category,
      location:    parsed.location || null,
    })
    .select("id")
    .single();

  if (error || !listing) return { error: "글 등록에 실패했어요. 다시 시도해 주세요." };

  if (images.length > 0) {
    const uploadErr = await uploadListingImages(supabase, user.id, listing.id, images);
    if (uploadErr) return { error: uploadErr };
  }

  redirect("/listings");
}

// ── 판매글 수정 ───────────────────────────────────────────────
// 사용 방법: updateListing.bind(null, listing.id) 로 id를 미리 바인딩합니다.
export async function updateListing(
  id: string,
  _prev: ListingResult,
  formData: FormData,
): Promise<ListingResult> {
  const parsed = parseForm(formData);
  const err = validateForm(parsed);
  if (err) return { error: err };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요해요." };

  const newImages = extractImageFiles(formData);
  const deleteImageIds = formData.getAll("deleteImageIds").map(String);

  const { count: existingCount } = await supabase
    .from("listing_images")
    .select("id", { count: "exact", head: true })
    .eq("listing_id", id);

  const remainingCount = (existingCount ?? 0) - deleteImageIds.length;
  const imageErr = validateImageFiles(newImages, Math.max(remainingCount, 0));
  if (imageErr) return { error: imageErr };

  // .eq("user_id", user.id) 조건으로 코드 레벨 이중 보호 (DB RLS와 함께)
  const { error } = await supabase
    .from("listings")
    .update({
      title:       parsed.title,
      description: parsed.desc || null,
      price:       parsed.price,
      category:    parsed.category,
      location:    parsed.location || null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "수정에 실패했어요. 다시 시도해 주세요." };

  if (deleteImageIds.length > 0) {
    const { data: toDelete } = await supabase
      .from("listing_images")
      .select("id, path")
      .eq("listing_id", id)
      .in("id", deleteImageIds);

    if (toDelete && toDelete.length > 0) {
      await deleteListingImagesByPath(supabase, toDelete.map((img) => img.path));
      await supabase
        .from("listing_images")
        .delete()
        .in("id", toDelete.map((img) => img.id));
    }
  }

  if (newImages.length > 0) {
    const uploadErr = await uploadListingImages(supabase, user.id, id, newImages);
    if (uploadErr) return { error: uploadErr };
  }

  redirect(`/listings/${id}`);
}

// ── 판매글 삭제 ───────────────────────────────────────────────
// 사용 방법: deleteListing.bind(null, listing.id) 로 id를 미리 바인딩합니다.
export async function deleteListing(id: string): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: images } = await supabase
    .from("listing_images")
    .select("path")
    .eq("listing_id", id);

  if (images && images.length > 0) {
    await deleteListingImagesByPath(supabase, images.map((img) => img.path));
  }

  // .eq("user_id", user.id) 조건으로 코드 레벨 이중 보호 (DB RLS와 함께)
  // listing_images 행은 외래키 ON DELETE CASCADE로 함께 삭제됨
  await supabase
    .from("listings")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  redirect("/listings");
}
