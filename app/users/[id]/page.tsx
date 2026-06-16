import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SweetPotato } from "@/components/sweet-potato";
import { Avatar } from "@/components/avatar";
import { ListingCard } from "@/components/listing-card";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, nickname, bio, avatar_url")
    .eq("id", id)
    .single();

  if (!profile) notFound();

  const { data: listings } = await supabase
    .from("listings")
    .select("*")
    .eq("user_id", id)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  // 대표 사진 일괄 조회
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
      <header className="flex items-center gap-3 px-5 py-4">
        <Link href="/listings" className="rounded-full p-1.5 transition hover:bg-flesh-soft/30">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-soil"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <div className="flex items-center gap-2">
          <SweetPotato className="h-7 w-7" />
          <span className="font-brand text-lg text-goguma">프로필</span>
        </div>
      </header>

      {/* 프로필 헤더 */}
      <div className="flex flex-col items-center gap-2 px-5 pb-6 pt-2 text-center">
        <Avatar url={profile.avatar_url} nickname={profile.nickname} size={88} />
        <h1 className="text-lg font-bold text-foreground">{profile.nickname}</h1>
        <p className="max-w-xs whitespace-pre-wrap text-sm text-soil-soft">
          {profile.bio || "아직 자기소개가 없어요."}
        </p>
      </div>

      <main className="flex-1 px-4 pb-8">
        <p className="px-1 pb-2 text-sm font-semibold text-soil">
          판매중인 글 {listings?.length ?? 0}개
        </p>
        {!listings || listings.length === 0 ? (
          <p className="py-12 text-center text-sm text-soil-soft">아직 등록한 판매글이 없어요.</p>
        ) : (
          <div className="divide-y divide-flesh-soft/50">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                sellerNickname={profile.nickname}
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
