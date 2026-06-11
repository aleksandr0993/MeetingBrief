"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  decodeIntegrationToken,
  encodeIntegrationToken,
  exportToNotion,
} from "@/lib/notion/export";
import type { Brief, Integration, Transcript } from "@/types/database";

export async function saveNotionIntegration(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const token = String(formData.get("notion_token") ?? "").trim();
  const parentPageId = String(formData.get("parent_page_id") ?? "").trim();

  if (!token || !parentPageId) {
    return { error: "Notion token and parent page ID are required" };
  }

  const { error } = await supabase.from("integrations").upsert(
    {
      user_id: user.id,
      provider: "notion",
      access_token_encrypted: encodeIntegrationToken(token),
      metadata_json: {
        parent_page_id: parentPageId,
        dev_only_unencrypted: true,
      },
    },
    { onConflict: "user_id,provider" }
  );

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/app/settings/integrations");
  return { success: true };
}

export async function exportMeetingToNotion(meetingId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { data: integration } = await supabase
    .from("integrations")
    .select("*")
    .eq("user_id", user.id)
    .eq("provider", "notion")
    .maybeSingle<Integration>();

  if (!integration?.metadata_json?.parent_page_id) {
    return {
      error: "Configure Notion integration in Settings before exporting.",
    };
  }

  const { data: meeting } = await supabase
    .from("meetings")
    .select("*")
    .eq("id", meetingId)
    .eq("user_id", user.id)
    .single();

  if (!meeting) {
    return { error: "Meeting not found" };
  }

  const { data: brief } = await supabase
    .from("briefs")
    .select("*")
    .eq("meeting_id", meetingId)
    .maybeSingle<Brief>();

  if (!brief) {
    return { error: "Brief not ready yet" };
  }

  const { data: transcript } = await supabase
    .from("transcripts")
    .select("*")
    .eq("meeting_id", meetingId)
    .maybeSingle<Transcript>();

  try {
    const url = await exportToNotion(
      {
        token: decodeIntegrationToken(integration.access_token_encrypted),
        parentPageId: integration.metadata_json.parent_page_id,
      },
      brief,
      transcript,
      meeting.title ?? "Meeting Brief"
    );

    await supabase.from("exports").insert({
      meeting_id: meetingId,
      provider: "notion",
      status: "completed",
      external_url: url,
    });

    revalidatePath(`/app/meetings/${meetingId}`);
    return { success: true, url };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Export failed unexpectedly";

    await supabase.from("exports").insert({
      meeting_id: meetingId,
      provider: "notion",
      status: "failed",
      external_url: null,
    });

    return { error: message };
  }
}
