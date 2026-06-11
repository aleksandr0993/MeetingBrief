import type { MeetingBrief } from "@/lib/schemas/meeting-brief";
import type { Brief, Transcript } from "@/types/database";

const NOTION_VERSION = process.env.NOTION_API_VERSION ?? "2022-06-28";

interface NotionConfig {
  token: string;
  parentPageId: string;
}

export async function exportToNotion(
  config: NotionConfig,
  brief: Brief,
  transcript: Transcript | null,
  meetingTitle: string
): Promise<string> {
  const children = buildNotionBlocks(brief, transcript, meetingTitle);

  const response = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      parent: { page_id: normalizeNotionId(config.parentPageId) },
      properties: {
        title: {
          title: [{ text: { content: meetingTitle.slice(0, 2000) } }],
        },
      },
      children: children.slice(0, 100),
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Notion API error: ${response.status} ${body}`);
  }

  const data = (await response.json()) as { url?: string; id: string };
  return data.url ?? `https://notion.so/${data.id.replace(/-/g, "")}`;
}

function normalizeNotionId(id: string): string {
  const cleaned = id.replace(/-/g, "");
  if (cleaned.length === 32) {
    return `${cleaned.slice(0, 8)}-${cleaned.slice(8, 12)}-${cleaned.slice(12, 16)}-${cleaned.slice(16, 20)}-${cleaned.slice(20)}`;
  }
  return id;
}

function buildNotionBlocks(
  brief: Brief,
  transcript: Transcript | null,
  meetingTitle: string
) {
  const blocks: Array<Record<string, unknown>> = [];

  blocks.push(heading("Summary"));
  blocks.push(paragraph(brief.summary.short));
  for (const point of brief.summary.detailed) {
    blocks.push(bullet(point));
  }

  blocks.push(heading("Decisions"));
  if (brief.decisions_json.length === 0) {
    blocks.push(paragraph("No explicit decisions recorded."));
  } else {
    for (const d of brief.decisions_json) {
      blocks.push(bullet(`${d.decision}${d.reason ? ` — ${d.reason}` : ""}`));
    }
  }

  blocks.push(heading("Action Items"));
  if (brief.action_items_json.length === 0) {
    blocks.push(paragraph("No action items identified."));
  } else {
    for (const item of brief.action_items_json) {
      blocks.push(
        bullet(
          `${item.task} (Owner: ${item.owner}, Due: ${item.due_date}, Priority: ${item.priority})`
        )
      );
    }
  }

  blocks.push(heading("Risks"));
  if (brief.risks_json.length === 0) {
    blocks.push(paragraph("No risks identified."));
  } else {
    for (const risk of brief.risks_json) {
      blocks.push(
        bullet(
          `${risk.risk} [${risk.severity}]${risk.mitigation ? ` — Mitigation: ${risk.mitigation}` : ""}`
        )
      );
    }
  }

  blocks.push(heading("Follow-up Email"));
  blocks.push(paragraph(`Subject: ${brief.follow_up_email_subject}`));
  blocks.push(paragraph(brief.follow_up_email_body));

  blocks.push(heading("Transcript"));
  if (transcript?.raw_text) {
    const chunks = chunkText(transcript.raw_text, 1800);
    for (const chunk of chunks.slice(0, 20)) {
      blocks.push(paragraph(chunk));
    }
  } else {
    blocks.push(paragraph("Transcript not available."));
  }

  blocks.push(divider());
  blocks.push(paragraph(`Exported from MeetingBrief — ${meetingTitle}`));

  return blocks;
}

function heading(text: string) {
  return {
    object: "block",
    type: "heading_2",
    heading_2: { rich_text: [{ type: "text", text: { content: text } }] },
  };
}

function paragraph(text: string) {
  return {
    object: "block",
    type: "paragraph",
    paragraph: {
      rich_text: [{ type: "text", text: { content: text.slice(0, 2000) } }],
    },
  };
}

function bullet(text: string) {
  return {
    object: "block",
    type: "bulleted_list_item",
    bulleted_list_item: {
      rich_text: [{ type: "text", text: { content: text.slice(0, 2000) } }],
    },
  };
}

function divider() {
  return { object: "block", type: "divider", divider: {} };
}

function chunkText(text: string, size: number): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}

export function decodeIntegrationToken(stored: string): string {
  try {
    return Buffer.from(stored, "base64").toString("utf-8");
  } catch {
    return stored;
  }
}

export function encodeIntegrationToken(token: string): string {
  return Buffer.from(token, "utf-8").toString("base64");
}

export type { MeetingBrief };
