"use client";

import { useState } from "react";
import { createComment, updateComment, deleteComment } from "@/app/actions/comments";
import { CommentForm } from "@/components/comment-form";
import { AuthorPopover } from "@/components/author-popover";
import { timeAgo } from "@/lib/utils";

export type CommentNode = {
  id: string;
  content: string;
  isDeleted: boolean;
  authorId: string;
  authorNickname: string;
  authorAvatarUrl: string | null;
  authorBio: string | null;
  createdAt: string;
  updatedAt: string;
  replies: CommentNode[];
};

export function CommentItem({
  comment,
  listingId,
  currentUserId,
  isReply = false,
}: {
  comment: CommentNode;
  listingId: string;
  currentUserId: string | null;
  isReply?: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const isOwner = currentUserId !== null && currentUserId === comment.authorId;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {comment.isDeleted ? (
            <p className="text-sm italic text-soil-soft">삭제된 댓글입니다</p>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <AuthorPopover
                  userId={comment.authorId}
                  nickname={comment.authorNickname}
                  avatarUrl={comment.authorAvatarUrl}
                  bio={comment.authorBio}
                  avatarSize={24}
                />
                <span className="text-[11px] text-soil-soft">{timeAgo(comment.createdAt)}</span>
              </div>
              {isEditing ? (
                <div className="mt-1">
                  <CommentForm
                    action={updateComment.bind(null, comment.id, listingId)}
                    initialContent={comment.content}
                    submitLabel="수정 완료"
                    autoFocus
                    onSuccess={() => setIsEditing(false)}
                  />
                </div>
              ) : (
                <p className="mt-0.5 whitespace-pre-wrap text-sm text-foreground">{comment.content}</p>
              )}
            </>
          )}
        </div>
      </div>

      {!comment.isDeleted && !isEditing && (
        <div className="flex gap-3 text-xs text-soil-soft">
          {!isReply && (
            <button type="button" onClick={() => setIsReplying((v) => !v)} className="hover:text-soil">
              답글
            </button>
          )}
          {isOwner && (
            <>
              <button type="button" onClick={() => setIsEditing(true)} className="hover:text-soil">
                수정
              </button>
              {confirmingDelete ? (
                <span className="flex items-center gap-2">
                  <span className="text-red-500">삭제할까요?</span>
                  <button
                    type="button"
                    onClick={() => deleteComment(comment.id, listingId)}
                    className="font-semibold text-red-500 hover:text-red-600"
                  >
                    삭제
                  </button>
                  <button type="button" onClick={() => setConfirmingDelete(false)} className="hover:text-soil">
                    취소
                  </button>
                </span>
              ) : (
                <button type="button" onClick={() => setConfirmingDelete(true)} className="hover:text-red-500">
                  삭제
                </button>
              )}
            </>
          )}
        </div>
      )}

      {isReplying && (
        <div className="mt-1">
          <CommentForm
            action={createComment.bind(null, listingId, comment.id)}
            placeholder="답글을 남겨보세요"
            submitLabel="답글 등록"
            autoFocus
            onSuccess={() => setIsReplying(false)}
          />
        </div>
      )}

      {comment.replies.length > 0 && (
        <div className="ml-4 mt-2 flex flex-col gap-3 border-l border-flesh-soft/60 pl-3">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              listingId={listingId}
              currentUserId={currentUserId}
              isReply
            />
          ))}
        </div>
      )}
    </div>
  );
}
