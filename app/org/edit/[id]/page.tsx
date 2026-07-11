"use client";

/** /org/edit/[id] — edit an existing posting; the form stays fully editable. */
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { DraftPostingForm } from "@/intake/DraftPostingForm";
import {
  getPosting,
  updatePosting,
  type PostingRecord,
} from "@/intake/postingStore";

export default function EditPostingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [posting, setPosting] = useState<PostingRecord | null | undefined>();

  useEffect(() => {
    void getPosting(id).then((p) => setPosting(p));
  }, [id]);

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-2">
        <Link href="/org" className="text-lg text-emerald-700 hover:underline">
          ← Back to your postings
        </Link>
        <h1 className="text-3xl font-bold text-zinc-900">Edit posting</h1>
      </header>

      {posting === undefined ? (
        <p className="text-lg text-zinc-600">Loading…</p>
      ) : posting === null ? (
        <p className="rounded-2xl bg-amber-50 p-6 text-xl text-amber-900">
          We could not find that posting. It may have been removed.
        </p>
      ) : (
        <DraftPostingForm
          initial={posting}
          submitLabel="Save changes"
          successMessage="Saved! Your changes are live."
          onSubmit={(values) =>
            void updatePosting(id, {
              ...values,
              // keep the original source info; editing doesn't re-extract
              sourceUrl: posting.sourceUrl,
              sourceType: posting.sourceType,
              extractionStatus: posting.extractionStatus,
            })
          }
        />
      )}
    </main>
  );
}
