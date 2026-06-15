import { AuthCard } from "@/components/auth-card";
import { AuthForm } from "@/components/auth-form";
import { signup } from "@/app/actions/auth";

export default function SignupPage() {
  return (
    <AuthCard
      title="회원가입"
      subtitle="고구마밭의 새 농부가 되어 주세요 🌱"
    >
      <AuthForm mode="signup" action={signup} />
    </AuthCard>
  );
}
