import Link from "next/link";
import { SweetPotato } from "@/components/sweet-potato";
import { ListingForm } from "@/components/listing-form";
import { createListing } from "@/app/actions/listings";

export default function NewListingPage() {
  return (
    <div className="flex flex-1 flex-col">
      {/* 상단 바 */}
      <header className="flex items-center gap-3 px-5 py-4">
        <Link href="/" className="rounded-full p-1.5 transition hover:bg-flesh-soft/30">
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
          <span className="font-brand text-lg text-goguma">판매글 작성</span>
        </div>
      </header>

      {/* 폼 영역 */}
      <main className="flex-1 px-5 pb-8 pt-2">
        <div className="mx-auto max-w-lg rounded-3xl border border-flesh-soft/60 bg-cream/90 px-6 py-7 shadow-xl backdrop-blur">
          <ListingForm action={createListing} />
        </div>
      </main>

      <div className="soil-stripe h-3 w-full" />
    </div>
  );
}
