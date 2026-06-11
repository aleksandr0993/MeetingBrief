export type MeetingStatus =
  | "uploaded"
  | "transcribed"
  | "completed"
  | "failed";

export interface Profile {
  id: string;
  email: string | null;
  created_at: string;
}

export interface Meeting {
  id: string;
  user_id: string;
  title: string | null;
  meeting_type: string;
  participants_text: string | null;
  audio_path: string | null;
  duration_seconds: number | null;
  status: MeetingStatus;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface Transcript {
  id: string;
  meeting_id: string;
  raw_text: string;
  diarized_json: Record<string, unknown> | null;
  language: string | null;
  created_at: string;
}

export interface Brief {
  id: string;
  meeting_id: string;
  summary: { short: string; detailed: string[] };
  decisions_json: Array<{
    decision: string;
    reason?: string;
    confidence: string;
    source_quote?: string;
  }>;
  action_items_json: Array<{
    task: string;
    owner: string;
    due_date: string;
    priority: string;
    status: string;
    source_quote?: string;
  }>;
  risks_json: Array<{
    risk: string;
    severity: string;
    mitigation?: string;
  }>;
  follow_up_email_subject: string;
  follow_up_email_body: string;
  notion_markdown: string;
  created_at: string;
}

export interface Integration {
  id: string;
  user_id: string;
  provider: string;
  access_token_encrypted: string;
  workspace_id: string | null;
  metadata_json: {
    parent_page_id?: string;
    dev_only_unencrypted?: boolean;
  } | null;
  created_at: string;
}

export interface Export {
  id: string;
  meeting_id: string;
  provider: string;
  status: string;
  external_url: string | null;
  created_at: string;
}
