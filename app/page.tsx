import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/actions/auth";
import { SweetPotato } from "@/components/sweet-potato";

export default async function HomePage() {
  // proxy(미들웨어)가 비로그인 사용자를 이미 막아주지만, 사용자 정보를 직접 가져옵니다.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const nickname =
    (user?.user_metadata?.nickname as string | undefined) ??
    user?.email?.split("@")[0] ??
    "고구마 농부";

  return (
    <div className="flex flex-1 flex-col">
      {/* 상단 바 */}
      <header className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2">
          <SweetPotato className="h-9 w-9" />
          <span className="font-brand text-xl text-goguma">고구마 마켓</span>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-full border border-flesh-soft bg-cream/80 px-4 py-1.5 text-sm font-semibold text-soil transition hover:bg-flesh-soft/40"
          >
            로그아웃
          </button>
        </form>
      </header>

      {/* 환영 영역 */}
      <main className="flex flex-1 flex-col items-center justify-center px-5 text-center">
        <div className="rounded-3xl border border-flesh-soft/60 bg-cream/90 px-8 py-10 shadow-xl backdrop-blur">
          <SweetPotato className="mx-auto h-28 w-28" />
          <h1 className="mt-3 font-brand text-3xl text-goguma">
            {nickname}님, 환영해요!
          </h1>
          <p className="mt-2 text-soil">
            로그인에 성공했어요 🎉
            <br />
            다음 단계에서 중고 물건을 사고팔 수 있게 만들 거예요.
          </p>
          <p className="mt-4 inline-block rounded-full bg-flesh-soft/30 px-4 py-1.5 text-sm text-soil-soft">
            로그인 계정: {user?.email}
          </p>
          <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/listings"
              className="inline-block rounded-2xl border border-flesh-soft bg-cream/80 px-6 py-2.5 text-base font-semibold text-soil shadow-sm transition hover:bg-flesh-soft/40"
            >
              목록 보기 🧺
            </Link>
            <Link
              href="/listings/new"
              className="inline-block rounded-2xl bg-goguma px-6 py-2.5 text-base font-semibold text-cream shadow-md transition hover:bg-goguma-deep"
            >
              판매글 작성하기 🍠
            </Link>
          </div>
        </div>
      </main>

      {/* 하단 흙 이랑 장식 */}
      <div className="soil-stripe h-3 w-full" />
    </div>
  );
}
