"use client";

/**
 * /org — organization dashboard: see, edit, and delete all of the org's
 * postings, plus a clear path to create a new one. Kept on separate URLs
 * from the participant-facing pages (nonprofit.md, Feature 1).
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DEMO_ORG_ID,
  deletePosting,
  duplicatePosting,
  listPostings,
  type PostingRecord,
} from "@/intake/postingStore";

export default function OrgDashboardPage() {
  const [postings, setPostings] = useState<PostingRecord[] | null>(null);

  useEffect(() => {
    void listPostings(DEMO_ORG_ID).then(setPostings);
  }, []);

  async function handleDelete(p: PostingRecord) {
    if (!window.confirm(`Archive "${p.name}"? This cannot be undone.`)) return;
    await deletePosting(p.id);
    setPostings(await listPostings(DEMO_ORG_ID));
  }

  async function handleDuplicate(p: PostingRecord) {
    const currentDate = new Date(p.date || new Date());
    const nextDate = new Date(currentDate);
    nextDate.setDate(nextDate.getDate() + 7); // Default: +7 days
    const newDate = nextDate.toISOString().split("T")[0];

    const dateStr = window.prompt(
      `Duplicate "${p.name}" for which date? (YYYY-MM-DD)`,
      newDate
    );
    if (!dateStr) return;

    await duplicatePosting(p.id, dateStr);
    setPostings(await listPostings(DEMO_ORG_ID));
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Your postings</h1>
          <p className="mt-1 text-lg text-zinc-700">
            Everything your organization has shared with the community.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/org/analytics"
            className="rounded-full border-2 border-emerald-600 px-6 py-3 text-lg font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            📊 Reports
          </Link>
          <Link
            href="/org/new"
            className="rounded-full bg-emerald-600 px-6 py-3 text-lg font-semibold text-white hover:bg-emerald-700 focus-visible:ring-4 focus-visible:ring-emerald-500"
          >
            + New posting
          </Link>
        </div>
      </header>

      {postings === null ? (
        <p className="text-lg text-zinc-600">Loading…</p>
      ) : postings.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-zinc-300 p-10 text-center">
          <p className="text-xl text-zinc-700">No postings yet.</p>
          <p className="mt-2 text-lg text-zinc-600">
            Create your first one — you can paste an event link and we will
            fill in the form for you.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {postings.map((p) => (
            <li
              key={p.id}
              className="flex flex-col gap-3 rounded-2xl border-2 border-zinc-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold text-zinc-900">
                  {p.name}
                </h2>
                <p className="text-base text-zinc-600">
                  {p.date || "No date"}
                  {p.location ? ` · ${p.location}` : ""}
                  {" · "}
                  <span className="capitalize">{p.reviewStatus}</span>
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link
                  href={`/org/edit/${p.id}`}
                  className="rounded-full border-2 border-emerald-600 px-5 py-2 text-lg font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDuplicate(p)}
                  className="rounded-full border-2 border-blue-300 px-5 py-2 text-lg font-semibold text-blue-700 hover:bg-blue-50"
                  title="Duplicate for a recurring event"
                >
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  className="rounded-full border-2 border-red-300 px-5 py-2 text-lg font-semibold text-red-700 hover:bg-red-50"
                  title="Archive this posting"
                >
                  Archive
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
