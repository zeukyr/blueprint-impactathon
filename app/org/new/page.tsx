"use client";

/** /org/new — create a posting (with optional URL prepopulation). */
import Link from "next/link";
import { DraftPostingForm } from "@/intake/DraftPostingForm";
import { createPosting, DEMO_ORG_ID } from "@/intake/postingStore";

export default function NewPostingPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-2">
        <Link href="/org" className="text-lg text-emerald-700 hover:underline">
          ← Back to your postings
        </Link>
        <h1 className="text-3xl font-bold text-zinc-900">Post an opportunity</h1>
        <p className="text-lg text-zinc-700">
          Share an event, program, or service with the Belonging Collective
          community.
        </p>
      </header>
      <DraftPostingForm
        onSubmit={(posting) => void createPosting(DEMO_ORG_ID, posting)}
      />
    </main>
  );
}
