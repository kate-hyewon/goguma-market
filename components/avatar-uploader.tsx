"use client";

import { useActionState, useState } from "react";
import { uploadAvatar } from "@/app/actions/profile";
import { Avatar } from "@/components/avatar";

export function AvatarUploader({
  currentUrl,
  nickname,
}: {
  currentUrl: string | null;
  nickname: string;
}) {
  const [state, formAction, isPending] = useActionState(uploadAvatar, undefined);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  return (
    <form action={formAction} className="flex flex-col items-center gap-3">
      <label className="group relative cursor-pointer">
        <Avatar url={previewUrl ?? currentUrl} nickname={nickname} size={96} />
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 text-xs font-semibold text-transparent transition group-hover:bg-black/40 group-hover:text-white">
          변경
        </span>
        <input
          type="file"
          name="avatar"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setPreviewUrl(URL.createObjectURL(file));
          }}
        />
      </label>

      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-goguma px-4 py-1.5 text-sm font-semibold text-cream shadow-sm transition hover:bg-goguma-deep disabled:opacity-60"
      >
        {isPending ? "업로드 중…" : "사진 저장"}
      </button>
    </form>
  );
}
