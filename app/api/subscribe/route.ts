import { NextResponse } from "next/server";
import { getQuestions } from "@/lib/data";
import { answersToTags } from "@/lib/scoring";
import type { QuizAnswers } from "@/types";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { email, answers, eventIds } = body as {
    email?: string;
    answers?: QuizAnswers;
    eventIds?: string[];
  };

  const trimmedEmail = email?.trim().toLowerCase() ?? "";

  if (!isValidEmail(trimmedEmail)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, {
      status: 400,
    });
  }

  const tags = answersToTags(getQuestions(), answers ?? {});

  // MVP: log subscription intent. Wire to Supabase or an email provider later.
  console.info("[subscribe]", {
    email: trimmedEmail,
    eventIds: eventIds ?? [],
    tags,
    subscribedAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
