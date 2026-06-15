"use client";

import { useState } from "react";
import { deleteListing } from "@/app/actions/listings";

export function DeleteButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const boundDelete = deleteListing.bind(null, id);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="flex-1 rounded-2xl border border-red-200 bg-red-50 py-3 text-base font-semibold text-red-500 transition hover:bg-red-100"
      >
        삭제
      </button>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center text-sm font-semibold text-red-500">
        정말 삭제할까요? 되돌릴 수 없어요.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="flex-1 rounded-2xl border border-flesh-soft bg-cream/80 py-2.5 text-sm font-semibold text-soil transition hover:bg-flesh-soft/30"
        >
          취소
        </button>
        <form action={boundDelete} className="flex-1">
          <button
            type="submit"
            className="w-full rounded-2xl bg-red-500 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-red-600"
          >
            삭제하기
          </button>
        </form>
      </div>
    </div>
  );
}
