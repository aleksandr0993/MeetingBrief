import { z } from "zod";

export const MeetingBriefSchema = z.object({
  title: z.string(),
  meeting_type: z.string(),
  language: z.enum(["ru", "en", "mixed", "unknown"]),
  summary: z.object({
    short: z.string(),
    detailed: z.array(z.string()),
  }),
  decisions: z.array(
    z.object({
      decision: z.string(),
      reason: z.string().optional(),
      confidence: z.enum(["high", "medium", "low"]),
      source_quote: z.string().optional(),
    })
  ),
  action_items: z.array(
    z.object({
      task: z.string(),
      owner: z.union([z.string(), z.literal("unclear")]),
      due_date: z.union([z.string(), z.literal("not_specified")]),
      priority: z.enum(["high", "medium", "low"]),
      status: z.literal("todo"),
      source_quote: z.string().optional(),
    })
  ),
  risks: z.array(
    z.object({
      risk: z.string(),
      severity: z.enum(["high", "medium", "low"]),
      mitigation: z.string().optional(),
    })
  ),
  follow_up_email: z.object({
    subject: z.string(),
    body: z.string(),
  }),
  notion_markdown: z.string(),
});

export type MeetingBrief = z.infer<typeof MeetingBriefSchema>;

export const BRIEF_GENERATION_RULES = `
Generation rules:
- Do not invent action items. Only include tasks explicitly discussed or agreed upon.
- If owner is unclear, use "unclear".
- If deadline is not mentioned, use "not_specified".
- Separate actual decisions from discussion topics.
- Include source_quote when possible from the transcript.
- Follow-up email should be ready to send with proper greeting and sign-off.
- For sales/client calls, make the email polite and client-facing.
- For product/internal calls, make the email concise and action-oriented.
- For personal calls, avoid corporate tone.
- Return ONLY valid JSON matching the schema. No markdown fences or extra text.
`.trim();
