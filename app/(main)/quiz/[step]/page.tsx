"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Legacy per-step route — quiz is now one conversational flow. */
export default function QuizStepRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/quiz");
  }, [router]);

  return null;
}
