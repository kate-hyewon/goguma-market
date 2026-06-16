"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toggleLike } from "@/app/actions/likes";

export function LikeButton({
  listingId,
  liked,
  count,
  isLoggedIn,
}: {
  listingId: string;
  liked: boolean;
  count: number;
  isLoggedIn: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  if (!isLoggedIn) {
    return (
      <Link
        href="/login"
        className="flex items-center gap-1.5 rounded-full border border-flesh-soft bg-cream/80 px-4 py-2 text-sm font-semibold text-soil"
      >
        🤍 좋아요 {count}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => toggleLike(listingId))}
      className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold shadow-sm transition disabled:opacity-60 ${
        liked
          ? "border-goguma bg-goguma text-cream"
          : "border-flesh-soft bg-cream/80 text-soil hover:bg-flesh-soft/30"
      }`}
    >
      {liked ? "❤️" : "🤍"} 좋아요 {count}
    </button>
  );
}
