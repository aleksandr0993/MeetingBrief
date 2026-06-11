"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function ProcessingPoller({
  meetingId,
  status,
}: {
  meetingId: string;
  status: string;
}) {
  const router = useRouter();
  const isProcessing = status === "uploaded" || status === "transcribed";

  useEffect(() => {
    if (!isProcessing) return;

    const interval = setInterval(() => {
      router.refresh();
    }, 3000);

    return () => clearInterval(interval);
  }, [isProcessing, router, meetingId]);

  return null;
}
