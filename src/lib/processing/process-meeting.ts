import { createServiceClient } from "@/lib/supabase/admin";
import { transcribeAudio } from "@/lib/processing/transcribe";
import { generateBrief } from "@/lib/processing/generate-brief";
import type { Meeting } from "@/types/database";

export async function processMeeting(meetingId: string): Promise<void> {
  const supabase = createServiceClient();

  const { data: meeting, error: meetingError } = await supabase
    .from("meetings")
    .select("*")
    .eq("id", meetingId)
    .single<Meeting>();

  if (meetingError || !meeting) {
    throw new Error(meetingError?.message ?? "Meeting not found");
  }

  if (!meeting.audio_path) {
    await failMeeting(supabase, meetingId, "No audio file attached to this meeting.");
    return;
  }

  try {
    const { data: fileData, error: downloadError } = await supabase.storage
      .from("meeting-audio")
      .download(meeting.audio_path);

    if (downloadError || !fileData) {
      throw new Error(downloadError?.message ?? "Failed to download audio file");
    }

    const buffer = Buffer.from(await fileData.arrayBuffer());
    const filename = meeting.audio_path.split("/").pop() ?? "audio.mp3";

    const { text, language } = await transcribeAudio(buffer, filename);

    const { error: transcriptError } = await supabase.from("transcripts").upsert(
      {
        meeting_id: meetingId,
        raw_text: text,
        language,
      },
      { onConflict: "meeting_id" }
    );

    if (transcriptError) {
      throw new Error(transcriptError.message);
    }

    await supabase
      .from("meetings")
      .update({ status: "transcribed", error_message: null })
      .eq("id", meetingId);

    const brief = await generateBrief(
      text,
      meeting.meeting_type,
      meeting.participants_text
    );

    const { error: briefError } = await supabase.from("briefs").upsert(
      {
        meeting_id: meetingId,
        summary: brief.summary,
        decisions_json: brief.decisions,
        action_items_json: brief.action_items,
        risks_json: brief.risks,
        follow_up_email_subject: brief.follow_up_email.subject,
        follow_up_email_body: brief.follow_up_email.body,
        notion_markdown: brief.notion_markdown,
      },
      { onConflict: "meeting_id" }
    );

    if (briefError) {
      throw new Error(briefError.message);
    }

    await supabase
      .from("meetings")
      .update({
        status: "completed",
        title: brief.title,
        error_message: null,
      })
      .eq("id", meetingId);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Processing failed unexpectedly";
    await failMeeting(supabase, meetingId, message);
    throw error;
  }
}

async function failMeeting(
  supabase: ReturnType<typeof createServiceClient>,
  meetingId: string,
  message: string
) {
  await supabase
    .from("meetings")
    .update({ status: "failed", error_message: message })
    .eq("id", meetingId);
}
