import OpenAI from "openai";
import { toFile } from "openai/uploads";
import { isMockMode } from "@/lib/env";
import { SAMPLE_TRANSCRIPT } from "@/lib/mock/sample-data";

export interface TranscriptionResult {
  text: string;
  language: string;
}

export async function transcribeAudio(
  audioBuffer: Buffer,
  filename: string
): Promise<TranscriptionResult> {
  if (isMockMode()) {
    await delay(1500);
    return {
      text: SAMPLE_TRANSCRIPT,
      language: "en",
    };
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const file = await toFile(audioBuffer, filename, {
    type: guessMimeType(filename),
  });

  const response = await openai.audio.transcriptions.create({
    file,
    model: "whisper-1",
    response_format: "verbose_json",
  });

  const text =
    typeof response === "string" ? response : (response.text ?? "");
  const language =
    typeof response === "object" && "language" in response
      ? String(response.language ?? "unknown")
      : "unknown";

  return { text, language };
}

function guessMimeType(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const map: Record<string, string> = {
    mp3: "audio/mpeg",
    m4a: "audio/mp4",
    wav: "audio/wav",
    webm: "audio/webm",
  };
  return map[ext ?? ""] ?? "audio/mpeg";
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
