import { AuthCard } from "@/components/auth-card";
import { AuthForm } from "@/components/auth-form";
import { login } from "@/app/actions/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;

  return (
    <AuthCard
      title="로그인"
      subtitle="고구마밭에 다시 오신 걸 환영해요!"
      message={message}
    >
      <AuthForm mode="login" action={login} />
    </AuthCard>
  );
}
