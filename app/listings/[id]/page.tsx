import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SweetPotato } from "@/components/sweet-potato";
import { DeleteButton } from "@/components/delete-button";
import { ImageGallery } from "@/components/image-gallery";
import { LikeButton } from "@/components/like-button";
import { CommentSection } from "@/components/comment-section";
import type { CommentNode } from "@/components/comment-item";
import { AuthorPopover } from "@/components/author-popover";
import { timeAgo, formatPrice } from "@/lib/utils";

type AuthorInfo = { nickname: string; avatarUrl: string | null; bio: string | null };

// 평평한 댓글 목록을 부모-자식 트리로 묶는다 (대댓글은 1단계만 사용)
function buildCommentTree(
  rows: {
    id: string;
    parent_id: string | null;
    content: string;
    is_deleted: boolean;
    user_id: string;
    created_at: string;
    updated_at: string;
  }[],
  authorMap: Record<string, AuthorInfo>,
): CommentNode[] {
  const nodeMap = new Map<string, CommentNode>();
  for (const row of rows) {
    const author = authorMap[row.user_id];
    nodeMap.set(row.id, {
      id: row.id,
      content: row.content,
      isDeleted: row.is_deleted,
      authorId: row.user_id,
      authorNickname: author?.nickname ?? "고구마 농부",
      authorAvatarUrl: author?.avatarUrl ?? null,
      authorBio: author?.bio ?? null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      replies: [],
    });
  }

  const roots: CommentNode[] = [];
  for (const row of rows) {
    const node = nodeMap.get(row.id)!;
    if (row.parent_id && nodeMap.has(row.parent_id)) {
      nodeMap.get(row.parent_id)!.replies.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

const CATEGORY_EMOJI: Record<string, string> = {
  "디지털기기": "📱",
  "생활가전": "🏠",
  "가구/인테리어": "🛋️",
  "의류/잡화": "👕",
  "도서/음반": "📚",
  "식물": "🌱",
  "기타": "📦",
};

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: listing }, { data: { user } }] = await Promise.all([
    supabase.from("listings").select("*").eq("id", id).single(),
    supabase.auth.getUser(),
  ]);

  if (!listing) notFound();

  const { data: images } = await supabase
    .from("listing_images")
    .select("id, url")
    .eq("listing_id", id)
    .order("created_at", { ascending: true });

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname, bio, avatar_url")
    .eq("id", listing.user_id)
    .single();

  const [{ count: likeCount }, { data: myLike }, { data: commentRows }] = await Promise.all([
    supabase.from("listing_likes").select("id", { count: "exact", head: true }).eq("listing_id", id),
    user
      ? supabase.from("listing_likes").select("id").eq("listing_id", id).eq("user_id", user.id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("listing_comments")
      .select("id, parent_id, content, is_deleted, user_id, created_at, updated_at")
      .eq("listing_id", id)
      .order("created_at", { ascending: true }),
  ]);

  const commentUserIds = [...new Set((commentRows ?? []).map((c) => c.user_id))];
  const { data: commentProfiles } =
    commentUserIds.length > 0
      ? await supabase.from("profiles").select("id, nickname, bio, avatar_url").in("id", commentUserIds)
      : { data: [] };
  const commentAuthorMap: Record<string, AuthorInfo> = Object.fromEntries(
    (commentProfiles ?? []).map((p) => [
      p.id,
      { nickname: p.nickname, avatarUrl: p.avatar_url, bio: p.bio },
    ]),
  );
  const commentTree = buildCommentTree(commentRows ?? [], commentAuthorMap);
  const commentCount = (commentRows ?? []).filter((c) => !c.is_deleted).length;

  const sellerNickname = profile?.nickname ?? "고구마 농부";
  const emoji = CATEGORY_EMOJI[listing.category] ?? "📦";
  const isOwner = user?.id === listing.user_id;

  return (
    <div className="flex flex-1 flex-col">
      {/* 상단 바 */}
      <header className="flex items-center gap-3 px-5 py-4">
        <Link
          href="/listings"
          className="rounded-full p-1.5 transition hover:bg-flesh-soft/30"
        >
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
          <span className="font-brand text-lg text-goguma">상품 상세</span>
        </div>
        {/* 내 글일 때만 수정 버튼을 헤더 오른쪽에도 표시 */}
        {isOwner && (
          <Link
            href={`/listings/${id}/edit`}
            className="ml-auto rounded-full border border-flesh-soft bg-cream/80 px-4 py-1.5 text-sm font-semibold text-soil transition hover:bg-flesh-soft/40"
          >
            수정
          </Link>
        )}
      </header>

      {/* 이미지 영역 */}
      <ImageGallery images={images ?? []} fallbackEmoji={emoji} />

      <main className="flex-1 px-5 pb-8">
        {/* 판매자 정보 */}
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-flesh-soft/60 bg-cream/80 px-4 py-3 shadow-sm">
          <AuthorPopover
            userId={listing.user_id}
            nickname={sellerNickname}
            avatarUrl={profile?.avatar_url ?? null}
            bio={profile?.bio ?? null}
            avatarSize={40}
            subtitle={isOwner ? "판매자 (나)" : "판매자"}
          />
        </div>

        {/* 카테고리 뱃지 + 등록 시각 */}
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-full bg-flesh-soft/50 px-2.5 py-0.5 text-xs font-semibold text-soil">
            {listing.category}
          </span>
          <span className="text-xs text-soil-soft">
            {timeAgo(listing.created_at)}
          </span>
        </div>

        {/* 제목 */}
        <h1 className="mb-3 text-xl font-bold leading-snug text-foreground">
          {listing.title}
        </h1>

        {/* 가격 */}
        <p className="mb-4 text-2xl font-bold text-goguma">
          {formatPrice(listing.price)}
        </p>

        {/* 거래 장소 */}
        {listing.location && (
          <div className="mb-4 flex items-center gap-1.5 text-sm text-soil">
            <span>📍</span>
            <span>{listing.location}</span>
          </div>
        )}

        {/* 상품 설명 */}
        {listing.description && (
          <div className="mb-6 rounded-2xl border border-flesh-soft/60 bg-cream/80 p-4 shadow-sm">
            <p className="mb-2 text-sm font-semibold text-soil">상품 설명</p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {listing.description}
            </p>
          </div>
        )}

        {/* 내 글일 때만 수정·삭제 버튼 */}
        {isOwner && (
          <div className="mb-6 flex gap-3">
            <Link
              href={`/listings/${id}/edit`}
              className="flex-1 rounded-2xl border border-flesh-soft bg-cream/80 py-3 text-center text-base font-semibold text-soil transition hover:bg-flesh-soft/30"
            >
              수정하기
            </Link>
            <DeleteButton id={id} />
          </div>
        )}

        {/* 좋아요 */}
        <div className="mb-6">
          <LikeButton
            listingId={id}
            liked={!!myLike}
            count={likeCount ?? 0}
            isLoggedIn={!!user}
          />
        </div>

        {/* 댓글 */}
        <div className="rounded-2xl border border-flesh-soft/60 bg-cream/80 p-4 shadow-sm">
          <CommentSection
            listingId={id}
            comments={commentTree}
            commentCount={commentCount}
            currentUserId={user?.id ?? null}
          />
        </div>
      </main>

      <div className="soil-stripe h-3 w-full" />
    </div>
  );
}
