"use client";

import { createComment } from "@/app/actions/comments";
import { CommentForm } from "@/components/comment-form";
import { CommentItem, type CommentNode } from "@/components/comment-item";

export function CommentSection({
  listingId,
  comments,
  commentCount,
  currentUserId,
}: {
  listingId: string;
  comments: CommentNode[];
  commentCount: number;
  currentUserId: string | null;
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-semibold text-soil">댓글 {commentCount}개</p>

      {currentUserId ? (
        <CommentForm action={createComment.bind(null, listingId, null)} />
      ) : (
        <p className="rounded-xl bg-flesh-soft/30 px-4 py-2.5 text-sm text-soil-soft">
          댓글을 남기려면 로그인해 주세요.
        </p>
      )}

      {comments.length === 0 ? (
        <p className="py-4 text-center text-sm text-soil-soft">아직 댓글이 없어요.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              listingId={listingId}
              currentUserId={currentUserId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
