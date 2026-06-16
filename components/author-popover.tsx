"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/avatar";

export function AuthorPopover({
  userId,
  nickname,
  avatarUrl,
  bio,
  avatarSize = 32,
  subtitle,
}: {
  userId: string;
  nickname: string;
  avatarUrl: string | null;
  bio: string | null;
  avatarSize?: number;
  subtitle?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-left"
      >
        <Avatar url={avatarUrl} nickname={nickname} size={avatarSize} />
        <span className="flex flex-col">
          <span className="font-semibold text-soil hover:underline">{nickname}</span>
          {subtitle && <span className="text-xs text-soil-soft">{subtitle}</span>}
        </span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-20 mt-2 w-64 rounded-2xl border border-flesh-soft bg-cream p-4 shadow-xl">
          <div className="flex items-center gap-3">
            <Avatar url={avatarUrl} nickname={nickname} size={48} />
            <p className="font-semibold text-foreground">{nickname}</p>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm text-soil-soft">
            {bio || "아직 자기소개가 없어요."}
          </p>
          <Link
            href={`/users/${userId}`}
            onClick={() => setOpen(false)}
            className="mt-3 block rounded-full bg-goguma px-3 py-1.5 text-center text-sm font-semibold text-cream shadow-sm transition hover:bg-goguma-deep"
          >
            이 사람의 글 모아보기
          </Link>
        </div>
      )}
    </div>
  );
}
