import Link from "next/link";
import { UploadForm } from "@/components/app/upload-form";
import { Badge, statusColor } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { formatDate, friendlyStatus } from "@/lib/utils";
import { getMeetingTypeLabel } from "@/lib/meeting-types";
import type { Meeting } from "@/types/database";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: meetings } = await supabase
    .from("meetings")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(20)
    .returns<Meeting[]>();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-gray-600">
          Upload a recording and get a structured meeting handoff.
        </p>
      </div>

      {params.error ? (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {params.error}
        </div>
      ) : null}

      <UploadForm />

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Recent meetings
        </h2>
        {!meetings?.length ? (
          <Card>
            <p className="text-sm text-gray-500">
              No meetings yet. Upload your first recording to get started.
            </p>
          </Card>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <ul className="divide-y divide-gray-100">
              {meetings.map((meeting) => (
                <li key={meeting.id}>
                  <Link
                    href={`/app/meetings/${meeting.id}`}
                    className="flex items-center justify-between px-5 py-4 hover:bg-gray-50"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {meeting.title ?? "Untitled meeting"}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {getMeetingTypeLabel(meeting.meeting_type)} ·{" "}
                        {formatDate(meeting.created_at)}
                      </p>
                    </div>
                    <Badge color={statusColor(meeting.status)}>
                      {friendlyStatus(meeting.status)}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
