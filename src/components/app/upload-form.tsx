"use client";

import { MEETING_TYPES } from "@/lib/meeting-types";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { uploadMeeting } from "@/app/app/actions";
import { useState } from "react";

export function UploadForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    try {
      await uploadMeeting(formData);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Upload meeting recording"
        description="Supported formats: mp3, m4a, wav, webm"
      />
      <form action={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="audio"
            className="block text-sm font-medium text-gray-700"
          >
            Audio file
          </label>
          <input
            id="audio"
            name="audio"
            type="file"
            accept=".mp3,.m4a,.wav,.webm,audio/*"
            required
            className="mt-2 block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="meeting_type"
            className="block text-sm font-medium text-gray-700"
          >
            Meeting type
          </label>
          <select
            id="meeting_type"
            name="meeting_type"
            defaultValue="product_sync"
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {MEETING_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="participants"
            className="block text-sm font-medium text-gray-700"
          >
            Participants
          </label>
          <input
            id="participants"
            name="participants"
            type="text"
            placeholder="e.g. Alex, Jordan, Sam"
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? "Uploading..." : "Generate Brief"}
        </Button>
      </form>
    </Card>
  );
}
