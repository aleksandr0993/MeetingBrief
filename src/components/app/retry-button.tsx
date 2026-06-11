"use client";

import { retryProcessing } from "@/app/app/actions";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function RetryButton({ meetingId }: { meetingId: string }) {
  const router = useRouter();

  return (
    <form
      action={async () => {
        await retryProcessing(meetingId);
        router.refresh();
      }}
    >
      <Button type="submit" variant="secondary">
        Retry processing
      </Button>
    </form>
  );
}
