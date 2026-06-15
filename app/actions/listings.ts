"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ListingResult = { error: string } | undefined;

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

// ── 판매글 등록 ───────────────────────────────────────────────
export async function createListing(
  _prev: ListingResult,
  formData: FormData,
): Promise<ListingResult> {
  const parsed = parseForm(formData);
  const err = validateForm(parsed);
  if (err) return { error: err };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요해요." };

  const { error } = await supabase.from("listings").insert({
    user_id:     user.id,
    title:       parsed.title,
    description: parsed.desc || null,
    price:       parsed.price,
    category:    parsed.category,
    location:    parsed.location || null,
  });

  if (error) return { error: "글 등록에 실패했어요. 다시 시도해 주세요." };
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
  redirect(`/listings/${id}`);
}

// ── 판매글 삭제 ───────────────────────────────────────────────
// 사용 방법: deleteListing.bind(null, listing.id) 로 id를 미리 바인딩합니다.
export async function deleteListing(id: string): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // .eq("user_id", user.id) 조건으로 코드 레벨 이중 보호 (DB RLS와 함께)
  await supabase
    .from("listings")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  redirect("/listings");
}
