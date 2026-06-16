import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SweetPotato } from "@/components/sweet-potato";
import { ListingForm } from "@/components/listing-form";
import { updateListing } from "@/app/actions/listings";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: listing } = await supabase
    .from("listings")
    .select("*")
    .eq("id", id)
    .single();

  if (!listing) notFound();

  // 내 글이 아니면 상세 페이지로 돌려보냅니다.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.id !== listing.user_id) redirect(`/listings/${id}`);

  const { data: images } = await supabase
    .from("listing_images")
    .select("id, url")
    .eq("listing_id", id)
    .order("created_at", { ascending: true });

  // id를 updateListing에 미리 바인딩해서 폼에 넘겨줍니다.
  const boundAction = updateListing.bind(null, id);

  return (
    <div className="flex flex-1 flex-col">
      {/* 상단 바 */}
      <header className="flex items-center gap-3 px-5 py-4">
        <Link
          href={`/listings/${id}`}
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
          <span className="font-brand text-lg text-goguma">판매글 수정</span>
        </div>
      </header>

      <main className="flex-1 px-5 pb-8 pt-2">
        <div className="mx-auto max-w-lg rounded-3xl border border-flesh-soft/60 bg-cream/90 px-6 py-7 shadow-xl backdrop-blur">
          <ListingForm
            action={boundAction}
            initialValues={listing}
            existingImages={images ?? []}
            submitLabel="수정 완료 ✏️"
          />
        </div>
      </main>

      <div className="soil-stripe h-3 w-full" />
    </div>
  );
}
