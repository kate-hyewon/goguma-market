"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import type { ListingResult } from "@/app/actions/listings";
import { ImagePicker, type ExistingImage } from "@/components/image-picker";

const CATEGORIES = [
  "디지털기기",
  "생활가전",
  "가구/인테리어",
  "의류/잡화",
  "도서/음반",
  "식물",
  "기타",
];

type Action = (prev: ListingResult, formData: FormData) => Promise<ListingResult>;

type InitialValues = {
  title?: string;
  price?: number;
  category?: string;
  location?: string | null;
  description?: string | null;
};

export function ListingForm({
  action,
  initialValues,
  existingImages,
  submitLabel = "판매글 올리기 🍠",
}: {
  action: Action;
  initialValues?: InitialValues;
  existingImages?: ExistingImage[];
  submitLabel?: string;
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<ListingResult, FormData>(
    action,
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {/* 사진 */}
      <ImagePicker existingImages={existingImages} />

      {/* 제목 */}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-soil">제목 *</span>
        <input
          name="title"
          type="text"
          placeholder="상품 이름을 입력해 주세요"
          defaultValue={initialValues?.title}
          required
          className="rounded-xl border border-flesh-soft bg-white/80 px-4 py-2.5 text-foreground outline-none transition focus:border-goguma focus:ring-2 focus:ring-flesh-soft"
        />
      </label>

      {/* 가격 */}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-soil">가격 *</span>
        <div className="flex items-center gap-2">
          <input
            name="price"
            type="number"
            min="0"
            placeholder="0"
            defaultValue={initialValues?.price}
            required
            className="flex-1 rounded-xl border border-flesh-soft bg-white/80 px-4 py-2.5 text-foreground outline-none transition focus:border-goguma focus:ring-2 focus:ring-flesh-soft"
          />
          <span className="text-sm font-semibold text-soil-soft">원</span>
        </div>
      </label>

      {/* 카테고리 */}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-soil">카테고리</span>
        <select
          name="category"
          defaultValue={initialValues?.category ?? "기타"}
          className="rounded-xl border border-flesh-soft bg-white/80 px-4 py-2.5 text-foreground outline-none transition focus:border-goguma focus:ring-2 focus:ring-flesh-soft"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </label>

      {/* 거래 장소 */}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-soil">
          거래 장소 <span className="font-normal text-soil-soft">(선택)</span>
        </span>
        <input
          name="location"
          type="text"
          placeholder="예: 강남역 2번 출구"
          defaultValue={initialValues?.location ?? ""}
          className="rounded-xl border border-flesh-soft bg-white/80 px-4 py-2.5 text-foreground outline-none transition focus:border-goguma focus:ring-2 focus:ring-flesh-soft"
        />
      </label>

      {/* 상품 설명 */}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-soil">
          상품 설명 <span className="font-normal text-soil-soft">(선택)</span>
        </span>
        <textarea
          name="description"
          rows={5}
          placeholder="상품 상태, 구매 시기, 사용감 등을 자유롭게 적어 주세요"
          defaultValue={initialValues?.description ?? ""}
          className="resize-none rounded-xl border border-flesh-soft bg-white/80 px-4 py-2.5 text-foreground outline-none transition focus:border-goguma focus:ring-2 focus:ring-flesh-soft"
        />
      </label>

      {state?.error && (
        <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">
          {state.error}
        </p>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 rounded-2xl border border-flesh-soft bg-cream/80 py-3 text-base font-semibold text-soil transition hover:bg-flesh-soft/30"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="flex-[2] rounded-2xl bg-goguma py-3 text-base font-semibold text-cream shadow-md transition hover:bg-goguma-deep active:scale-[0.98] disabled:opacity-60"
        >
          {isPending ? "저장 중…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
