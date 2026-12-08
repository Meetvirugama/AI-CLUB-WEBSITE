import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import { api } from "../../lib/apiClient";
import { useAuth } from "../../contexts/AuthContext";
import { Progress } from "../lib/types";
import { saveProgress } from "../lib/storage";

const doneKeys = (p: Progress) => Object.keys(p).filter((k) => p[k]).sort();

/**
 * Keeps a signed-in visitor's ticked tasks in their account as well as in the browser, so their
 * progress follows them across devices and club admins can see it. Signed-out visitors keep
 * browser-only progress. On sign-in, browser and account progress are merged (a task ticked in
 * either place stays ticked); after that every change is saved, a moment after the last tick.
 */
export function useProgressSync(
  progress: Progress,
  setProgress: Dispatch<SetStateAction<Progress>>,
  hydrated: boolean,
): { synced: boolean } {
  const { user } = useAuth();
  const [ready, setReady] = useState(false);
  const lastSent = useRef<string>("");

  // Sign-in: merge account progress into the browser's.
  useEffect(() => {
    setReady(false);
    if (!hydrated || !user) return;
    let cancelled = false;
    api
      .get<{ done: string[] }>("/api/roadmap/progress", { cache: "no-store" })
      .then(({ done }) => {
        if (cancelled) return;
        lastSent.current = JSON.stringify([...done].sort());
        setProgress((prev) => {
          const merged: Progress = { ...prev };
          for (const k of done) merged[k] = true;
          saveProgress(merged);
          return merged;
        });
        setReady(true);
      })
      .catch(() => { /* offline or cold start: stay browser-only this visit */ });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, user?.id]);

  // Save changes to the account.
  useEffect(() => {
    if (!ready || !user) return;
    const keys = doneKeys(progress);
    const body = JSON.stringify(keys);
    if (body === lastSent.current) return;
    const t = setTimeout(() => {
      api.put("/api/roadmap/progress", { done: keys })
        .then(() => { lastSent.current = body; })
        .catch(() => { /* retried with the next change */ });
    }, 800);
    return () => clearTimeout(t);
  }, [progress, ready, user]);

  return { synced: ready && !!user };
}
