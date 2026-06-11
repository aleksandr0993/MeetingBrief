"use client";

import { useState } from "react";
import { saveNotionIntegration } from "@/app/app/settings/actions";
import { Button } from "@/components/ui/button";

export function NotionIntegrationForm({
  parentPageId,
}: {
  parentPageId?: string;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setMessage(null);
    const result = await saveNotionIntegration(formData);
    setLoading(false);

    if (result.error) {
      setMessage(result.error);
      return;
    }

    setMessage("Notion integration saved.");
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Dev note: tokens are stored with base64 encoding only. Do not use in
        production without proper encryption.
      </div>

      <div>
        <label
          htmlFor="notion_token"
          className="block text-sm font-medium text-gray-700"
        >
          Notion integration token
        </label>
        <input
          id="notion_token"
          name="notion_token"
          type="password"
          required
          placeholder="secret_..."
          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <div>
        <label
          htmlFor="parent_page_id"
          className="block text-sm font-medium text-gray-700"
        >
          Parent page ID
        </label>
        <input
          id="parent_page_id"
          name="parent_page_id"
          type="text"
          required
          defaultValue={parentPageId ?? ""}
          placeholder="Page ID where meeting notes should be created"
          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "Saving..." : "Save integration"}
      </Button>

      {message ? (
        <p
          className={`text-sm ${message.includes("saved") ? "text-green-700" : "text-red-600"}`}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
