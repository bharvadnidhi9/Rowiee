"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/states";
import { Button } from "@/components/ui/button";

export function AuthGate({
  children,
  index = "00",
  title = "Make this space yours.",
  description = "Sign in to bring your own material and keep everything scoped to your account.",
}: {
  children: React.ReactNode;
  index?: string;
  title?: React.ReactNode;
  description?: string;
}) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingState label="Checking your session…" />;
  if (!user) {
    return (
      <EmptyState
        index={index}
        title={title}
        description={description}
        action={
          <>
            <Link href="/register"><Button>Create an account</Button></Link>
            <Link href="/login"><Button variant="secondary">Sign in</Button></Link>
          </>
        }
      />
    );
  }
  return <>{children}</>;
}
