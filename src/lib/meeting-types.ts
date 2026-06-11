export const MEETING_TYPES = [
  { value: "product_sync", label: "Product sync" },
  { value: "sales_call", label: "Sales call" },
  { value: "client_call", label: "Client call" },
  { value: "one_on_one", label: "1:1" },
  { value: "personal_call", label: "Personal call" },
  { value: "other", label: "Other" },
] as const;

export type MeetingType = (typeof MEETING_TYPES)[number]["value"];

export function getMeetingTypeLabel(value: string): string {
  return MEETING_TYPES.find((t) => t.value === value)?.label ?? value;
}

export const ACCEPTED_AUDIO_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
  "audio/wav",
  "audio/x-wav",
  "audio/webm",
];

export const ACCEPTED_AUDIO_EXTENSIONS = [".mp3", ".m4a", ".wav", ".webm"];
