"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { HeroSceneLazy } from "@/components/scene/hero-scene-lazy";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/components/auth-provider";
import { getErrorMessage } from "@/lib/api";

const schema = z.object({
  name: z.string().min(1, "Name is required.").max(120),
  email: z.string().email("Enter a valid email."),
  password: z.string().min(8, "Use at least 8 characters."),
});

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser, user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const submitted = useRef(false);
  const form = useForm<FormValues>({ defaultValues: { name: "", email: "", password: "" } });

  useEffect(() => {
    if (user && !submitted.current) router.replace("/");
  }, [user, router]);

  async function onSubmit(values: FormValues) {
    setError(null);
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      form.setError(first.path[0] as keyof FormValues, { message: first.message });
      return;
    }
    try {
      submitted.current = true;
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      await registerUser({ ...parsed.data, timezone });
      router.push("/library");
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  return (
    <main className="grid min-h-screen bg-bg lg:grid-cols-[1.1fr_.9fr]">
      <div className="relative hidden overflow-hidden border-r border-border bg-charcoal lg:block">
        <HeroSceneLazy />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--charcoal)_20%,transparent),color-mix(in_srgb,var(--charcoal)_72%,transparent))]" />
        <div className="relative z-10 flex h-full flex-col justify-end p-14">
          <p className="meta text-muted">Rowiee</p>
          <h1 className="display-serif mt-6 max-w-xl text-[clamp(3rem,6vw,6rem)] text-ghost">
            Make it <em>yours</em>.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-[color-mix(in_srgb,var(--ghost)_72%,transparent)]">
            Start with an empty library. Add the subjects you actually want to learn.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <Card className="w-full max-w-md p-8 md:p-10">
          <Link href="/" className="meta text-muted hover:text-text">00 / Rowiee</Link>
          <h2 className="display-serif mt-6 text-[clamp(2.4rem,5vw,3.8rem)]">Create account</h2>
          <p className="mt-4 text-sm leading-7 text-muted">A local account for your personal learning space.</p>

          <form className="mt-8 space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <Field label="Name" error={form.formState.errors.name?.message}>
              <Input autoComplete="name" placeholder="Your name" {...form.register("name")} />
            </Field>
            <Field label="Email" error={form.formState.errors.email?.message}>
              <Input type="email" autoComplete="email" placeholder="you@example.com" {...form.register("email")} />
            </Field>
            <Field label="Password" hint="At least 8 characters." error={form.formState.errors.password?.message}>
              <Input type="password" autoComplete="new-password" placeholder="Create a password" {...form.register("password")} />
            </Field>

            {error ? <p role="alert" className="rounded-xl border border-[color-mix(in_srgb,var(--error)_35%,transparent)] bg-[color-mix(in_srgb,var(--error)_8%,transparent)] px-4 py-3 text-sm text-error">{error}</p> : null}

            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <p className="mt-8 text-sm text-muted">
            Already have an account?{" "}
            <Link href="/login" className="text-text underline decoration-border underline-offset-4 hover:decoration-text">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
