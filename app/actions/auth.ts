"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthResult = { error: string } | undefined;

// 로그인
export async function login(_prev: AuthResult, formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "이메일과 비밀번호를 입력해 주세요." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "로그인에 실패했어요. 이메일과 비밀번호를 확인해 주세요." };
  }

  revalidatePath("/", "layout");
  redirect("/");
}

// 회원가입
export async function signup(_prev: AuthResult, formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nickname = String(formData.get("nickname") ?? "").trim();

  if (!email || !password) {
    return { error: "이메일과 비밀번호를 입력해 주세요." };
  }
  if (password.length < 6) {
    return { error: "비밀번호는 6자 이상으로 만들어 주세요." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // 닉네임을 사용자 메타데이터에 저장해 둡니다(나중에 활용).
      data: { nickname: nickname || email.split("@")[0] },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // 이메일 확인이 켜져 있으면 session 없이 가입만 됩니다.
  if (data.user && !data.session) {
    redirect("/login?message=" + encodeURIComponent("가입 확인 메일을 보냈어요. 메일을 확인한 뒤 로그인해 주세요. 🍠"));
  }

  revalidatePath("/", "layout");
  redirect("/");
}

// 로그아웃
export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
