"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Plus, Upload } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/shell/app-shell";
import { HeroSceneLazy } from "@/components/scene/hero-scene-lazy";
import { TiltCard } from "@/components/ui/tilt-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api, getErrorMessage, unwrap } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";
import { fadeUp, stagger } from "@/lib/motion";

export default function HomePage() {
  const reduce = useReducedMotion();
  const { user } = useAuth();
  const spaces = useQuery({
    queryKey: ["spaces"],
    queryFn: () => unwrap(api.GET("/api/spaces")),
    enabled: !!user,
  });
  const activity = useQuery({
    queryKey: ["progress", "activity", "home"],
    queryFn: async () => (await unwrap(api.GET("/api/progress/activity", { params: { query: { limit: 5 } } }))) as { id: string; event_type: string; topic_name: string; created_at: string }[],
    enabled: !!user,
  });

  const hasSpaces = (spaces.data?.length ?? 0) > 0;

  return (
    <AppShell>
      <div className="mx-auto max-w-[1600px] space-y-8">
        <section className="relative min-h-[72vh] overflow-hidden rounded-[2rem] border border-border bg-charcoal">
          <HeroSceneLazy />
          <div className="absolute inset-0 bg-[linear-gradient(115deg,color-mix(in_srgb,var(--charcoal)_84%,transparent)_0%,color-mix(in_srgb,var(--charcoal)_62%,transparent)_38%,color-mix(in_srgb,var(--charcoal)_18%,transparent)_100%)]" />
          <motion.div
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="relative z-10 flex min-h-[72vh] max-w-4xl flex-col justify-end p-8 md:p-14"
          >
            <motion.p variants={fadeUp} className="meta text-muted">00 / Personal learning</motion.p>
            <motion.h1 variants={fadeUp} className="display-serif mt-6 max-w-5xl text-[clamp(3.4rem,10vw,8.8rem)] text-ghost">
              Learn what <em>you</em> choose.
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-8 max-w-xl text-lg leading-8 text-[color-mix(in_srgb,var(--ghost)_78%,transparent)]">
              Bring your own syllabus, notes, or curiosity. Rowiee turns it into a Space you can study, question, and actually keep.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-10 flex flex-wrap items-center gap-4">
              <Link href={user ? "/library?create=1" : "/register"}>
                <Button size="lg" className="gap-3">
                  <Plus size={16} aria-hidden="true" />
                  Create a Space
                </Button>
              </Link>
              <Link href={user ? "/library?upload=1" : "/register"}>
                <Button size="lg" variant="secondary" className="gap-3 border-[color-mix(in_srgb,var(--ghost)_20%,transparent)] text-ghost hover:bg-[color-mix(in_srgb,var(--ghost)_8%,transparent)]">
                  <Upload size={16} aria-hidden="true" />
                  Upload a syllabus
                </Button>
              </Link>
            </motion.div>
          </motion.div>
          <div className="absolute bottom-8 right-8 z-10 hidden md:block">
            <p className="meta text-[color-mix(in_srgb,var(--ghost)_55%,transparent)]">A calm place for serious study</p>
          </div>
        </section>

        {user ? (
          <section className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
            <TiltCard className="p-8 md:p-10">
              <p className="meta text-muted">01 / Continue</p>
              {spaces.isLoading ? (
                <div className="mt-6 space-y-3">
                  <div className="h-10 w-2/3 animate-pulse rounded bg-[color-mix(in_srgb,var(--sage)_20%,transparent)]" />
                  <div className="h-5 w-1/2 animate-pulse rounded bg-[color-mix(in_srgb,var(--sage)_14%,transparent)]" />
                </div>
              ) : hasSpaces ? (
                <>
                  <h2 className="display-serif mt-5 text-[clamp(2rem,4vw,3.8rem)]">
                    Pick up where <em>you</em> left off.
                  </h2>
                  <p className="mt-4 max-w-xl text-muted">Your Spaces are ready. Open one to study, ask the teacher, or plan a session.</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    {spaces.data!.slice(0, 3).map((space) => (
                      <Link
                        key={space.id}
                        href={`/library?space=${space.id}`}
                        className="focus-ring group flex items-center gap-3 rounded-full border border-border px-4 py-3 text-sm transition hover:bg-[color-mix(in_srgb,var(--sage)_12%,transparent)]"
                      >
                        <span className="h-2 w-2 rounded-full bg-sage" aria-hidden="true" />
                        <span>{space.name}</span>
                        <ArrowRight size={14} className="text-muted transition group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h2 className="display-serif mt-5 text-[clamp(2rem,4vw,3.8rem)]">
                    Your library is <em>empty</em>.
                  </h2>
                  <p className="mt-4 max-w-xl text-muted">No preset subjects. No fake progress. Create a Space for what you want to learn, or upload a syllabus and let Rowiee structure it.</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/library?create=1"><Button>Create a Space</Button></Link>
                    <Link href="/library?upload=1"><Button variant="secondary">Upload a syllabus</Button></Link>
                  </div>
                </>
              )}
            </TiltCard>

            <Card className="p-8 md:p-10">
              <div className="flex items-baseline justify-between gap-4">
                <p className="meta text-muted">02 / Recent activity</p>
                <Link href="/progress" className="focus-ring rounded text-xs text-muted hover:text-text">All progress</Link>
              </div>
              {activity.isLoading ? (
                <div className="mt-8 space-y-3">
                  <div className="h-10 animate-pulse rounded-xl bg-[color-mix(in_srgb,var(--sage)_16%,transparent)]" />
                  <div className="h-10 animate-pulse rounded-xl bg-[color-mix(in_srgb,var(--sage)_10%,transparent)]" />
                </div>
              ) : activity.isError ? (
                <p className="mt-8 text-sm text-error">{getErrorMessage(activity.error)}</p>
              ) : activity.data?.length ? (
                <ol className="mt-8 space-y-4">
                  {activity.data.map((event) => (
                    <li key={event.id} className="flex items-start justify-between gap-4 border-t border-border pt-4 first:border-t-0 first:pt-0">
                      <div>
                        <p className="text-base font-medium">{event.event_type.replaceAll("_", " ")}</p>
                        {event.topic_name ? <p className="mt-1 text-sm text-muted">{event.topic_name}</p> : null}
                      </div>
                      <span className="meta shrink-0 text-muted">{new Date(event.created_at).toLocaleDateString()}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="mt-8">
                  <h2 className="display-serif text-4xl">Nothing recorded <em>yet</em>.</h2>
                  <p className="mt-4 max-w-lg text-sm leading-7 text-muted">Your first quiz, completed session, or revision will appear here. Refreshing or opening the app will not.</p>
                </div>
              )}
            </Card>
          </section>
        ) : (
          <section className="grid gap-6 md:grid-cols-3">
            {[
              ["01 / Yours", "Bring what you want to learn", "No preset syllabus. Your topics, your pace, your sources."],
              ["02 / Grounded", "Answers from your material", "The teacher uses what you uploaded, with citations you can inspect."],
              ["03 / Honest", "Progress you can trust", "Streaks and mastery come from real study actions, not opening the app."],
            ].map((item) => (
              <TiltCard key={item[0]} className="p-7">
                <p className="meta text-muted">{item[0]}</p>
                <h2 className="mt-5 font-display text-3xl tracking-[-0.03em]">{item[1]}</h2>
                <p className="mt-4 text-sm leading-7 text-muted">{item[2]}</p>
              </TiltCard>
            ))}
          </section>
        )}
      </div>
    </AppShell>
  );
}

