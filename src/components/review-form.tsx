"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function ReviewForm({ transactionId }: { transactionId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId, rating, comment }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not save this rating.");
        return;
      }
      setDone(true);
      router.refresh();
    } catch {
      setError("Could not save this rating. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return <p className="text-sm text-accent">Thanks. Your rating was saved.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-3 rounded-2xl bg-background p-4">
      <p className="text-sm font-medium">Rate this seller</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            className={`text-xl ${value <= rating ? "text-star" : "text-line"}`}
            aria-label={`${value} stars`}
          >
            ★
          </button>
        ))}
      </div>
      <input
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Optional short review"
        className="field-input mt-0 text-sm"
      />
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
        {pending ? "Saving..." : "Rate seller"}
      </button>
    </form>
  );
}
