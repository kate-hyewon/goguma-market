import Link from "next/link";
import { timeAgo, formatPrice } from "@/lib/utils";

// 카테고리별 이모지(사진 없을 때 대신 보여줄 아이콘)
const CATEGORY_EMOJI: Record<string, string> = {
  "디지털기기": "📱",
  "생활가전": "🏠",
  "가구/인테리어": "🛋️",
  "의류/잡화": "👕",
  "도서/음반": "📚",
  "식물": "🌱",
  "기타": "📦",
};

type Listing = {
  id: string;
  title: string;
  price: number;
  category: string;
  location: string | null;
  created_at: string;
};

export function ListingCard({
  listing,
  sellerNickname,
}: {
  listing: Listing;
  sellerNickname: string;
}) {
  const emoji = CATEGORY_EMOJI[listing.category] ?? "📦";

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="flex gap-4 rounded-2xl px-1 py-4 transition hover:bg-flesh-soft/20 active:bg-flesh-soft/30"
    >
      {/* 이미지 자리 — 사진 없을 때 카테고리 이모지 */}
      <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-2xl bg-flesh-soft/40 text-4xl">
        {emoji}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="line-clamp-2 font-semibold leading-snug text-foreground">
          {listing.title}
        </p>
        <p className="text-xs text-soil-soft">
          {listing.location && `${listing.location} · `}
          {timeAgo(listing.created_at)}
        </p>
        <p className="mt-auto font-bold text-foreground">
          {formatPrice(listing.price)}
        </p>
        <p className="text-xs text-soil-soft">{sellerNickname}</p>
      </div>
    </Link>
  );
}
