"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SubmitEvaluation({ itemId }: { itemId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/items/${itemId}/submit`, { method: "POST" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not submit this listing.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not submit this listing. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={pending}
        onClick={submit}
        className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "Submitting..." : "Submit for admin approval"}
      </button>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
