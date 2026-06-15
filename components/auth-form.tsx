"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { AuthResult } from "@/app/actions/auth";

type Action = (prev: AuthResult, formData: FormData) => Promise<AuthResult>;

export function AuthForm({
  mode,
  action,
}: {
  mode: "login" | "signup";
  action: Action;
}) {
  const [state, formAction, isPending] = useActionState<AuthResult, FormData>(
    action,
    undefined,
  );

  const isSignup = mode === "signup";

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {isSignup && (
        <Field
          label="닉네임"
          name="nickname"
          type="text"
          placeholder="고구마 농부"
          autoComplete="nickname"
        />
      )}
      <Field
        label="이메일"
        name="email"
        type="email"
        placeholder="goguma@market.com"
        autoComplete="email"
        required
      />
      <Field
        label="비밀번호"
        name="password"
        type="password"
        placeholder="6자 이상"
        autoComplete={isSignup ? "new-password" : "current-password"}
        required
      />

      {state?.error && (
        <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 rounded-2xl bg-goguma px-4 py-3 text-base font-semibold text-cream shadow-md transition hover:bg-goguma-deep active:scale-[0.98] disabled:opacity-60"
      >
        {isPending ? "잠시만요…" : isSignup ? "고구마밭 가입하기 🌱" : "로그인 🍠"}
      </button>

      <p className="text-center text-sm text-soil">
        {isSignup ? (
          <>
            이미 회원이신가요?{" "}
            <Link href="/login" className="font-semibold text-goguma underline-offset-2 hover:underline">
              로그인
            </Link>
          </>
        ) : (
          <>
            아직 회원이 아니신가요?{" "}
            <Link href="/signup" className="font-semibold text-goguma underline-offset-2 hover:underline">
              회원가입
            </Link>
          </>
        )}
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type,
  placeholder,
  autoComplete,
  required,
}: {
  label: string;
  name: string;
  type: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-soil">{label}</span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="rounded-xl border border-flesh-soft bg-white/80 px-4 py-2.5 text-foreground outline-none transition focus:border-goguma focus:ring-2 focus:ring-flesh-soft"
      />
    </label>
  );
}
