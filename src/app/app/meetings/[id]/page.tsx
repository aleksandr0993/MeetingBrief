import Link from "next/link";
import { notFound } from "next/navigation";
import { ProcessingPoller } from "@/components/app/processing-poller";
import { ExportToNotionButton } from "@/components/app/export-notion-button";
import { RetryButton } from "@/components/app/retry-button";
import { Badge, statusColor } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { createClient } from "@/lib/supabase/server";
import { getMeetingTypeLabel } from "@/lib/meeting-types";
import { formatDate, friendlyStatus } from "@/lib/utils";
import type { Brief, Meeting, Transcript } from "@/types/database";

export default async function MeetingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: meeting } = await supabase
    .from("meetings")
    .select("*")
    .eq("id", id)
    .eq("user_id", user!.id)
    .maybeSingle<Meeting>();

  if (!meeting) notFound();

  const { data: brief } = await supabase
    .from("briefs")
    .select("*")
    .eq("meeting_id", id)
    .maybeSingle<Brief>();

  const { data: transcript } = await supabase
    .from("transcripts")
    .select("*")
    .eq("meeting_id", id)
    .maybeSingle<Transcript>();

  const isProcessing =
    meeting.status === "uploaded" || meeting.status === "transcribed";
  const isFailed = meeting.status === "failed";
  const isReady = meeting.status === "completed" && brief;

  const emailText = brief
    ? `Subject: ${brief.follow_up_email_subject}\n\n${brief.follow_up_email_body}`
    : "";

  return (
    <div className="space-y-8">
      <ProcessingPoller meetingId={id} status={meeting.status} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/app"
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            ← Back to dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">
            {meeting.title ?? "Meeting handoff"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {getMeetingTypeLabel(meeting.meeting_type)} ·{" "}
            {formatDate(meeting.created_at)}
            {meeting.participants_text
              ? ` · ${meeting.participants_text}`
              : ""}
          </p>
        </div>
        <Badge color={statusColor(meeting.status)} className="self-start">
          {friendlyStatus(meeting.status)}
        </Badge>
      </div>

      {isProcessing ? (
        <Card>
          <div className="flex items-center gap-3">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            <div>
              <p className="font-medium text-gray-900">Processing your meeting</p>
              <p className="text-sm text-gray-500">
                {meeting.status === "uploaded"
                  ? "Transcribing audio..."
                  : "Generating structured brief..."}
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      {isFailed ? (
        <Card className="border-red-200 bg-red-50">
          <h2 className="font-semibold text-red-900">Processing failed</h2>
          <p className="mt-2 text-sm text-red-700">
            {meeting.error_message ??
              "Something went wrong while processing this meeting."}
          </p>
          <div className="mt-4">
            <RetryButton meetingId={id} />
          </div>
        </Card>
      ) : null}

      {isReady ? (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <CopyButton
              text={emailText}
              label="Copy follow-up email"
              variant="primary"
            />
            <ExportToNotionButton meetingId={id} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Executive summary" />
              <p className="text-gray-700">{brief.summary.short}</p>
              <ul className="mt-4 space-y-2">
                {brief.summary.detailed.map((point, index) => (
                  <li key={index} className="text-sm text-gray-600">
                    • {point}
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <CardHeader title="Decisions" />
              {brief.decisions_json.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No explicit decisions were identified.
                </p>
              ) : (
                <ul className="space-y-4">
                  {brief.decisions_json.map((decision, index) => (
                    <li key={index} className="border-l-2 border-indigo-200 pl-4">
                      <p className="font-medium text-gray-900">
                        {decision.decision}
                      </p>
                      {decision.reason ? (
                        <p className="mt-1 text-sm text-gray-600">
                          {decision.reason}
                        </p>
                      ) : null}
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Badge color="indigo">{decision.confidence}</Badge>
                      </div>
                      {decision.source_quote ? (
                        <p className="mt-2 text-xs italic text-gray-500">
                          “{decision.source_quote}”
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card>
            <CardHeader title="Action items" />
            {brief.action_items_json.length === 0 ? (
              <p className="text-sm text-gray-500">No action items identified.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-500">
                      <th className="px-3 py-2 font-medium">Task</th>
                      <th className="px-3 py-2 font-medium">Owner</th>
                      <th className="px-3 py-2 font-medium">Due</th>
                      <th className="px-3 py-2 font-medium">Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {brief.action_items_json.map((item, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="px-3 py-3 text-gray-900">{item.task}</td>
                        <td className="px-3 py-3 text-gray-600">{item.owner}</td>
                        <td className="px-3 py-3 text-gray-600">
                          {item.due_date}
                        </td>
                        <td className="px-3 py-3">
                          <Badge
                            color={
                              item.priority === "high"
                                ? "red"
                                : item.priority === "medium"
                                  ? "yellow"
                                  : "gray"
                            }
                          >
                            {item.priority}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Risks & blockers" />
            {brief.risks_json.length === 0 ? (
              <p className="text-sm text-gray-500">No risks identified.</p>
            ) : (
              <ul className="space-y-3">
                {brief.risks_json.map((risk, index) => (
                  <li key={index} className="rounded-lg bg-gray-50 p-4">
                    <div className="flex items-center gap-2">
                      <Badge
                        color={
                          risk.severity === "high"
                            ? "red"
                            : risk.severity === "medium"
                              ? "yellow"
                              : "gray"
                        }
                      >
                        {risk.severity}
                      </Badge>
                      <p className="font-medium text-gray-900">{risk.risk}</p>
                    </div>
                    {risk.mitigation ? (
                      <p className="mt-2 text-sm text-gray-600">
                        Mitigation: {risk.mitigation}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Follow-up email"
                action={
                  <CopyButton text={emailText} label="Copy" variant="secondary" />
                }
              />
              <p className="text-sm font-medium text-gray-900">
                {brief.follow_up_email_subject}
              </p>
              <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
                {brief.follow_up_email_body}
              </pre>
            </Card>

            <Card>
              <CardHeader
                title="Notion markdown"
                action={
                  <CopyButton
                    text={brief.notion_markdown}
                    label="Copy"
                    variant="secondary"
                  />
                }
              />
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
                {brief.notion_markdown}
              </pre>
            </Card>
          </div>

          <Card>
            <details>
              <summary className="cursor-pointer font-semibold text-gray-900">
                Full transcript
              </summary>
              <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
                {transcript?.raw_text ?? "Transcript unavailable."}
              </pre>
            </details>
          </Card>
        </>
      ) : null}
    </div>
  );
}
