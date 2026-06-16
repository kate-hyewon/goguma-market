"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type CommentResult = { error: string } | undefined;

// ── 댓글 작성 (parentId가 있으면 대댓글) ─────────────────────────
// 사용 방법: createComment.bind(null, listingId, parentId) 로 미리 바인딩합니다.
export async function createComment(
  listingId: string,
  parentId: string | null,
  _prev: CommentResult,
  formData: FormData,
): Promise<CommentResult> {
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return { error: "댓글 내용을 입력해 주세요." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요해요." };

  const { error } = await supabase.from("listing_comments").insert({
    listing_id: listingId,
    parent_id: parentId,
    user_id: user.id,
    content,
  });

  if (error) return { error: "댓글 등록에 실패했어요. 다시 시도해 주세요." };
  revalidatePath(`/listings/${listingId}`);
}

// ── 댓글 수정 ───────────────────────────────────────────────
// 사용 방법: updateComment.bind(null, commentId, listingId) 로 미리 바인딩합니다.
export async function updateComment(
  commentId: string,
  listingId: string,
  _prev: CommentResult,
  formData: FormData,
): Promise<CommentResult> {
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return { error: "댓글 내용을 입력해 주세요." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요해요." };

  // .eq("user_id", user.id) 조건으로 코드 레벨 이중 보호 (DB RLS와 함께)
  const { error } = await supabase
    .from("listing_comments")
    .update({ content, updated_at: new Date().toISOString() })
    .eq("id", commentId)
    .eq("user_id", user.id)
    .eq("is_deleted", false);

  if (error) return { error: "댓글 수정에 실패했어요. 다시 시도해 주세요." };
  revalidatePath(`/listings/${listingId}`);
}

// ── 댓글 삭제 ───────────────────────────────────────────────
// 실제로 행을 지우면 답글이 끊기므로, is_deleted만 켜서 "삭제된 댓글입니다"로 표시한다.
export async function deleteComment(commentId: string, listingId: string): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  // content는 그대로 두고 is_deleted만 켠다. 화면에서는 항상 "삭제된 댓글입니다"로 가려서 보여준다.
  await supabase
    .from("listing_comments")
    .update({ is_deleted: true })
    .eq("id", commentId)
    .eq("user_id", user.id);

  revalidatePath(`/listings/${listingId}`);
}
