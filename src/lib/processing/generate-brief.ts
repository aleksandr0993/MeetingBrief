import Anthropic from "@anthropic-ai/sdk";
import {
  BRIEF_GENERATION_RULES,
  MeetingBriefSchema,
  type MeetingBrief,
} from "@/lib/schemas/meeting-brief";
import { getMeetingTypeLabel } from "@/lib/meeting-types";
import { isMockMode } from "@/lib/env";
import { SAMPLE_BRIEF } from "@/lib/mock/sample-data";

export async function generateBrief(
  transcript: string,
  meetingType: string,
  participantsText: string | null
): Promise<MeetingBrief> {
  if (isMockMode()) {
    await delay(2000);
    return MeetingBriefSchema.parse({
      ...SAMPLE_BRIEF,
      meeting_type: meetingType,
      title: SAMPLE_BRIEF.title,
    });
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const prompt = `You are MeetingBrief, an assistant that turns meeting transcripts into structured handoff documents.

Meeting type: ${getMeetingTypeLabel(meetingType)} (${meetingType})
Participants: ${participantsText || "Not specified"}

${BRIEF_GENERATION_RULES}

Return JSON with this exact structure:
{
  "title": "string",
  "meeting_type": "${meetingType}",
  "language": "ru" | "en" | "mixed" | "unknown",
  "summary": { "short": "string", "detailed": ["string"] },
  "decisions": [{ "decision": "string", "reason": "string?", "confidence": "high|medium|low", "source_quote": "string?" }],
  "action_items": [{ "task": "string", "owner": "string|unclear", "due_date": "string|not_specified", "priority": "high|medium|low", "status": "todo", "source_quote": "string?" }],
  "risks": [{ "risk": "string", "severity": "high|medium|low", "mitigation": "string?" }],
  "follow_up_email": { "subject": "string", "body": "string" },
  "notion_markdown": "string"
}

Transcript:
"""
${transcript}
"""`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }

  const jsonText = extractJson(textBlock.text);
  const parsed = JSON.parse(jsonText);
  return MeetingBriefSchema.parse(parsed);
}

function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1) {
    return text.slice(start, end + 1);
  }
  return text.trim();
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
