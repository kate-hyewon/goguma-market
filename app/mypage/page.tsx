import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SweetPotato } from "@/components/sweet-potato";
import { AvatarUploader } from "@/components/avatar-uploader";
import { BioForm } from "@/components/bio-form";

export default async function MyPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname, bio, avatar_url")
    .eq("id", user.id)
    .single();

  const nickname = profile?.nickname ?? "고구마 농부";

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
          <span className="font-brand text-lg text-goguma">마이페이지</span>
        </div>
      </header>

      <main className="flex-1 px-5 pb-8 pt-2">
        <div className="mx-auto flex max-w-lg flex-col gap-6 rounded-3xl border border-flesh-soft/60 bg-cream/90 px-6 py-7 shadow-xl backdrop-blur">
          <AvatarUploader currentUrl={profile?.avatar_url ?? null} nickname={nickname} />
          <BioForm initialBio={profile?.bio ?? null} />
          <Link
            href={`/users/${user.id}`}
            className="text-center text-sm font-semibold text-goguma underline-offset-2 hover:underline"
          >
            내 프로필 페이지 보기 →
          </Link>
        </div>
      </main>

      <div className="soil-stripe h-3 w-full" />
    </div>
  );
}
