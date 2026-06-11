"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { processMeeting } from "@/lib/processing/process-meeting";
import { ACCEPTED_AUDIO_EXTENSIONS } from "@/lib/meeting-types";

export async function uploadMeeting(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const file = formData.get("audio") as File | null;
  const meetingType = String(formData.get("meeting_type") ?? "other");
  const participantsText = String(formData.get("participants") ?? "").trim();

  if (!file || file.size === 0) {
    redirect("/app?error=Please select an audio file");
  }

  const ext = "." + (file.name.split(".").pop()?.toLowerCase() ?? "");
  if (!ACCEPTED_AUDIO_EXTENSIONS.includes(ext)) {
    redirect("/app?error=Unsupported file type. Use mp3, m4a, wav, or webm.");
  }

  const meetingId = crypto.randomUUID();
  const storagePath = `${user.id}/${meetingId}/${file.name}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("meeting-audio")
    .upload(storagePath, arrayBuffer, {
      contentType: file.type || "audio/mpeg",
      upsert: false,
    });

  if (uploadError) {
    redirect(`/app?error=${encodeURIComponent(uploadError.message)}`);
  }

  const title = file.name.replace(/\.[^.]+$/, "");

  const { error: insertError } = await supabase.from("meetings").insert({
    id: meetingId,
    user_id: user.id,
    title,
    meeting_type: meetingType,
    participants_text: participantsText || null,
    audio_path: storagePath,
    status: "uploaded",
  });

  if (insertError) {
    redirect(`/app?error=${encodeURIComponent(insertError.message)}`);
  }

  after(async () => {
    try {
      await processMeeting(meetingId);
    } catch (error) {
      console.error("Processing failed:", error);
    }
  });

  redirect(`/app/meetings/${meetingId}`);
}

export async function retryProcessing(meetingId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: meeting } = await supabase
    .from("meetings")
    .select("id")
    .eq("id", meetingId)
    .eq("user_id", user.id)
    .single();

  if (!meeting) {
    redirect("/app");
  }

  await supabase
    .from("meetings")
    .update({ status: "uploaded", error_message: null })
    .eq("id", meetingId);

  after(async () => {
    try {
      await processMeeting(meetingId);
    } catch (error) {
      console.error("Retry processing failed:", error);
    }
  });
}
