"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// 좋아요 토글: 이미 눌렀으면 취소, 아니면 추가. unique(listing_id, user_id) 제약으로 중복 방지.
export async function toggleLike(listingId: string): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: existing } = await supabase
    .from("listing_likes")
    .select("id")
    .eq("listing_id", listingId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    await supabase.from("listing_likes").delete().eq("id", existing.id);
  } else {
    await supabase.from("listing_likes").insert({ listing_id: listingId, user_id: user.id });
  }

  revalidatePath(`/listings/${listingId}`);
  revalidatePath("/listings");
}
