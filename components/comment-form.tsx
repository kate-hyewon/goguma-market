"use client";

import { useActionState, useEffect, useRef } from "react";
import type { CommentResult } from "@/app/actions/comments";

type Action = (prev: CommentResult, formData: FormData) => Promise<CommentResult>;

export function CommentForm({
  action,
  initialContent = "",
  placeholder = "댓글을 남겨보세요",
  submitLabel = "등록",
  autoFocus = false,
  onSuccess,
}: {
  action: Action;
  initialContent?: string;
  placeholder?: string;
  submitLabel?: string;
  autoFocus?: boolean;
  onSuccess?: () => void;
}) {
  const [state, formAction, isPending] = useActionState<CommentResult, FormData>(
    action,
    undefined,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  // 제출이 막 끝났고 에러가 없으면 성공으로 간주 → 입력창 비우고 닫기
  useEffect(() => {
    if (wasPending.current && !isPending && !state?.error) {
      formRef.current?.reset();
      onSuccess?.();
    }
    wasPending.current = isPending;
  }, [isPending, state, onSuccess]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-2">
      <textarea
        name="content"
        rows={2}
        required
        autoFocus={autoFocus}
        defaultValue={initialContent}
        placeholder={placeholder}
        className="resize-none rounded-xl border border-flesh-soft bg-white/80 px-3 py-2 text-sm text-foreground outline-none transition focus:border-goguma focus:ring-2 focus:ring-flesh-soft"
      />
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-goguma px-4 py-1.5 text-sm font-semibold text-cream shadow-sm transition hover:bg-goguma-deep disabled:opacity-60"
        >
          {isPending ? "등록 중…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
