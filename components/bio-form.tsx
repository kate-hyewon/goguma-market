"use client";

import { useActionState } from "react";
import { updateBio } from "@/app/actions/profile";

export function BioForm({ initialBio }: { initialBio: string | null }) {
  const [state, formAction, isPending] = useActionState(updateBio, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-soil">한 줄 자기소개</label>
      <input
        name="bio"
        type="text"
        maxLength={60}
        defaultValue={initialBio ?? ""}
        placeholder="나를 소개해보세요 (최대 60자)"
        className="rounded-xl border border-flesh-soft bg-white/80 px-4 py-2.5 text-foreground outline-none transition focus:border-goguma focus:ring-2 focus:ring-flesh-soft"
      />
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-goguma px-4 py-1.5 text-sm font-semibold text-cream shadow-sm transition hover:bg-goguma-deep disabled:opacity-60"
        >
          {isPending ? "저장 중…" : "저장"}
        </button>
      </div>
    </form>
  );
}
