"use client";

import Link from "next/link";
import Image from "next/image";
import { BookOpen, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AuthFormProps = {
  mode: "login" | "signup";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const isSignup = mode === "signup";

  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const formData = new FormData(event.currentTarget);

    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (isSignup && !fullName) {
      setError("Please enter your full name.");
      return;
    }

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (isSignup && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (isSignup && password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/app`,
            data: {
              full_name: fullName,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          router.push("/app");
          router.refresh();
          return;
        }

        setSuccess(
          "Your account has been created! Please check your email and click the confirmation link to activate your account.",
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/app");
        router.refresh();
        return;
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#D8D7CB]/80 bg-white/65 px-4 py-3.5 text-sm text-[#252923] outline-none transition placeholder:text-[#77796F] focus:border-[#75896B] focus:bg-white/90 focus:ring-2 focus:ring-[#75896B]/20";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#E9E5D9] px-5 py-8 sm:px-8 sm:py-10">
      {/* Full-screen background */}
      <div className="absolute inset-0">
        <Image
          src="/images/researchhub-library.jpeg"
          alt="Warm library with bookshelves and a research desk"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Subtle overlay to improve contrast */}
        <div className="absolute inset-0 bg-[#29271E]/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#29271E]/20" />
      </div>

      {/* Back to home */}
      <Link
        href="/"
        className="absolute right-6 top-6 z-20 inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/15 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-black/30 sm:right-10 sm:top-8"
      >
        <ArrowLeft size={16} />
        Back to home
      </Link>

      {/* Floating authentication card */}
      <div className="relative z-10 my-auto ml-auto w-full max-w-[470px] lg:mr-[7%] xl:mr-[10%]">
        <div className="rounded-[2rem] bg-gradient-to-br from-white/90 via-white/70 to-[#E7EBDD]/75 p-[1px] shadow-[0_25px_90px_rgba(35,38,27,0.28)] backdrop-blur-2xl">
          <div className="rounded-[calc(2rem-1px)] border border-white/70 bg-[#FAF9F4]/80 px-7 py-9 backdrop-blur-2xl sm:px-10 sm:py-11">
            {/* Brand */}
            <Link href="/" className="mb-9 inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#75896B] text-white shadow-sm">
                <BookOpen size={23} />
              </div>
              <span className="text-2xl font-semibold tracking-tight text-[#252923]">
                ResearchHub
              </span>
            </Link>

            {/* Heading */}
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-[#252923]">
                {isSignup ? "Create your account" : "Welcome back"}
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#555B51]">
                {isSignup
                  ? "Start exploring your research with AI."
                  : "Log in to continue your research journey."}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {isSignup && (
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-medium text-[#343A31]"
                  >
                    Full name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    placeholder="Your name"
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-[#343A31]"
                >
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={inputClass}
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-[#343A31]"
                  >
                    Password
                  </label>

                  {!isSignup && (
                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-[#64795B] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>

                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="Enter your password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  className={inputClass}
                />
              </div>

              {isSignup && (
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-[#343A31]"
                  >
                    Confirm password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    className={inputClass}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#75896B] py-3.5 text-sm font-semibold text-white shadow-md shadow-[#75896B]/20 transition hover:-translate-y-0.5 hover:bg-[#64795B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Please wait..."
                  : isSignup
                    ? "Create account"
                    : "Log in"}
              </button>
            </form>
            {error && (
              <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {success && (
              <div className="mt-4 rounded-lg border border-[#D8E3D0] bg-[#EDF3E8] px-4 py-3 text-sm leading-6 text-[#465B3D]">
                {success}
              </div>
            )}

            {/* Account navigation */}
            <p className="mt-8 text-center text-sm text-[#555B51]">
              {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
              <Link
                href={isSignup ? "/login" : "/signup"}
                className="font-semibold text-[#64795B] hover:underline"
              >
                {isSignup ? "Log in" : "Sign up"}
              </Link>
            </p>

            <div className="my-7 h-px bg-gradient-to-r from-transparent via-[#D8D9CE] to-transparent" />

            <p className="text-center text-xs leading-5 text-[#686D63]">
              Your research journey starts here.
              <br />
              By continuing, you agree to use ResearchHub responsibly.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
