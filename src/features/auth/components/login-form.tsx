"use client";

import { login } from "../api/auth-actions";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

const initialState = {
  error: "",
};

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    async (prevState: typeof initialState, formData: FormData) => {
      const res = await login(formData);
      if (res?.error) {
        return { error: res.error };
      }
      return { error: "" };
    },
    initialState
  );

  return (
    <div className="flex min-h-dvh bg-background">

      {/* Left Column - Form */}
      <div className="flex w-full flex-col px-5 py-6 sm:px-12 lg:w-[42%] lg:px-16">

        <Link href="/" className="flex min-h-11 items-center gap-3">
          <Image src="/brand/mawmaw-icon.png" width={40} height={40} alt="" className="rounded-full bg-forest-900 p-1.5" />
          <span className="text-xl font-medium text-forest-900 tracking-tight">Mawmaw.</span>
        </Link>

        <div className="my-auto w-full max-w-sm py-12">

          <div className="mb-10">
            <h1 className="font-serif text-4xl lg:text-5xl font-medium text-forest-900 tracking-tight mb-3">Masuk ke admin</h1>
            <p className="text-sm leading-relaxed text-text-secondary">
              Kelola proyek, artikel, layanan, dan pesan konsultasi studio.
            </p>
          </div>

          <form action={formAction} className="space-y-5">
            <div className="space-y-4">
              <div className="relative">
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-text-secondary">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="admin@mawmaw.com"
                  required
                  autoComplete="email"
                  className="w-full min-h-12 rounded-xl bg-forest-900/5 border border-transparent px-4 py-3 text-sm text-forest-900 placeholder:text-forest-900/55 transition-all hover:bg-forest-900/10 focus:bg-white focus:border-gold-700 focus:ring-4 focus:ring-gold-500/15 focus:outline-none"
                />
              </div>

              <div className="relative">
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-text-secondary">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full min-h-12 rounded-xl bg-forest-900/5 border border-transparent px-4 py-3 text-sm text-forest-900 placeholder:text-forest-900/55 transition-all hover:bg-forest-900/10 focus:bg-white focus:border-gold-700 focus:ring-4 focus:ring-gold-500/15 focus:outline-none"
                />
              </div>
            </div>

            {state?.error && (
              <div role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                <div>{state.error}</div>
              </div>
            )}

            <div className="pt-4">
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                size="lg"
                disabled={isPending}
              >
                {isPending ? "Memproses…" : "Masuk"}
              </Button>
            </div>
          </form>

        </div>
      </div>

      {/* Right Column - Image & Glass */}
      <div className="hidden flex-1 p-5 pl-0 lg:flex">
        <div className="relative w-full overflow-hidden rounded-xl bg-forest-900">
          {/* Beautiful Interior Image */}
          <Image
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=2000"
            alt=""
            fill
            className="object-cover"
            sizes="58vw"
          />

          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-forest-950/65 to-transparent" />

        </div>
      </div>

    </div>
  );
}
