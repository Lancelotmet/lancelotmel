"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { LearnerProgressKey } from "@/lib/portal/learner-progress";

export async function saveLearnerProgress(key: LearnerProgressKey, progress: unknown, expectedUserId?: string) {
  const { data: { session } } = await createSupabaseBrowserClient().auth.getSession();
  if (!session?.access_token) throw new Error("No active learner session.");
  if (expectedUserId && session.user.id !== expectedUserId) throw new Error("The learner session changed.");
  const response = await fetch("/api/learner-progress", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ key, progress }),
    signal: AbortSignal.timeout(25000)
  });
  if (!response.ok) throw new Error("Could not save learner progress.");
}
