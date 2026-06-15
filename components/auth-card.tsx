import { SweetPotato } from "@/components/sweet-potato";

// 로그인/회원가입 공용 카드 레이아웃
export function AuthCard({
  title,
  subtitle,
  message,
  children,
}: {
  title: string;
  subtitle: string;
  message?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <SweetPotato className="h-24 w-24 drop-shadow-sm" />
          <h1 className="mt-2 font-brand text-3xl text-goguma">고구마 마켓</h1>
          <p className="mt-1 text-sm text-soil">우리 동네 따뜻한 중고거래 🧡</p>
        </div>

        <div className="rounded-3xl border border-flesh-soft/60 bg-cream/90 p-7 shadow-xl backdrop-blur">
          <h2 className="font-brand text-2xl text-soil">{title}</h2>
          <p className="mb-5 mt-1 text-sm text-soil-soft">{subtitle}</p>

          {message && (
            <p className="mb-4 rounded-xl bg-leaf-soft/30 px-4 py-2.5 text-sm text-leaf">
              {message}
            </p>
          )}

          {children}
        </div>
      </div>
    </main>
  );
}
