import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/actions/auth";
import { SweetPotato } from "@/components/sweet-potato";
import { ListingCard } from "@/components/listing-card";

export default async function ListingsPage() {
  const supabase = await createClient();

  // 판매 중인 글 전체 불러오기 (최신순)
  const { data: listings } = await supabase
    .from("listings")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  // 판매자 닉네임 일괄 조회
  const userIds = [...new Set((listings ?? []).map((l) => l.user_id))];
  const { data: profiles } =
    userIds.length > 0
      ? await supabase.from("profiles").select("id, nickname").in("id", userIds)
      : { data: [] };

  const nicknameMap = Object.fromEntries(
    (profiles ?? []).map((p) => [p.id, p.nickname]),
  );

  // 대표 사진(각 판매글의 가장 먼저 올린 사진) 일괄 조회
  const listingIds = (listings ?? []).map((l) => l.id);
  const { data: images } =
    listingIds.length > 0
      ? await supabase
          .from("listing_images")
          .select("listing_id, url, created_at")
          .in("listing_id", listingIds)
          .order("created_at", { ascending: true })
      : { data: [] };

  const coverImageMap: Record<string, string> = {};
  for (const image of images ?? []) {
    if (!(image.listing_id in coverImageMap)) {
      coverImageMap[image.listing_id] = image.url;
    }
  }

  // 좋아요 수 / 댓글 수(삭제된 댓글 제외) 일괄 집계
  const [{ data: likeRows }, { data: commentRows }] =
    listingIds.length > 0
      ? await Promise.all([
          supabase.from("listing_likes").select("listing_id").in("listing_id", listingIds),
          supabase
            .from("listing_comments")
            .select("listing_id")
            .in("listing_id", listingIds)
            .eq("is_deleted", false),
        ])
      : [{ data: [] }, { data: [] }];

  const likeCountMap: Record<string, number> = {};
  for (const row of likeRows ?? []) {
    likeCountMap[row.listing_id] = (likeCountMap[row.listing_id] ?? 0) + 1;
  }
  const commentCountMap: Record<string, number> = {};
  for (const row of commentRows ?? []) {
    commentCountMap[row.listing_id] = (commentCountMap[row.listing_id] ?? 0) + 1;
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* 상단 바 */}
      <header className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2">
          <SweetPotato className="h-9 w-9" />
          <span className="font-brand text-xl text-goguma">고구마 마켓</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/mypage"
            className="text-sm font-semibold text-soil transition hover:text-goguma"
          >
            마이페이지
          </Link>
          <Link
            href="/listings/new"
            className="rounded-full bg-goguma px-4 py-1.5 text-sm font-semibold text-cream shadow-sm transition hover:bg-goguma-deep"
          >
            판매하기
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="text-sm text-soil-soft transition hover:text-soil"
            >
              로그아웃
            </button>
          </form>
        </div>
      </header>

      {/* 목록 */}
      <main className="flex-1 px-4 pb-8 pt-1">
        {!listings || listings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <SweetPotato className="h-20 w-20 opacity-40" />
            <p className="mt-4 text-soil-soft">아직 올라온 물건이 없어요.</p>
            <Link
              href="/listings/new"
              className="mt-4 rounded-2xl bg-goguma px-5 py-2.5 text-sm font-semibold text-cream shadow-md"
            >
              첫 판매글 올리기 🍠
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-flesh-soft/50">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                sellerNickname={nicknameMap[listing.user_id] ?? "고구마 농부"}
                coverImageUrl={coverImageMap[listing.id]}
                likeCount={likeCountMap[listing.id] ?? 0}
                commentCount={commentCountMap[listing.id] ?? 0}
              />
            ))}
          </div>
        )}
      </main>

      <div className="soil-stripe h-3 w-full" />
    </div>
  );
}
