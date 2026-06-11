"use client";

import { useState } from "react";
import { exportMeetingToNotion } from "@/app/app/settings/actions";
import { Button } from "@/components/ui/button";

export function ExportToNotionButton({ meetingId }: { meetingId: string }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);

  async function handleExport() {
    setLoading(true);
    setMessage(null);
    const result = await exportMeetingToNotion(meetingId);
    setLoading(false);

    if (result.error) {
      setMessage(result.error);
      return;
    }

    if (result.url) {
      setUrl(result.url);
      setMessage("Exported to Notion successfully.");
    }
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="secondary"
        onClick={handleExport}
        disabled={loading}
      >
        {loading ? "Exporting..." : "Export to Notion"}
      </Button>
      {message ? (
        <p className={`text-sm ${url ? "text-green-700" : "text-red-600"}`}>
          {message}{" "}
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="font-medium underline"
            >
              Open page
            </a>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
