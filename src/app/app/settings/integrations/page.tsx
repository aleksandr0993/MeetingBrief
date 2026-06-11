import { Card, CardHeader } from "@/components/ui/card";
import { NotionIntegrationForm } from "@/components/app/notion-integration-form";
import { createClient } from "@/lib/supabase/server";
import type { Integration } from "@/types/database";

export default async function IntegrationsSettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: integration } = await supabase
    .from("integrations")
    .select("*")
    .eq("user_id", user!.id)
    .eq("provider", "notion")
    .maybeSingle<Integration>();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
        <p className="mt-1 text-gray-600">
          Connect Notion to export meeting handoffs as pages.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Notion"
          description="Create a Notion internal integration, share a parent page with it, then paste the token and page ID below."
        />
        <NotionIntegrationForm
          parentPageId={integration?.metadata_json?.parent_page_id}
        />
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-900">Setup checklist</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-gray-600">
          <li>Create an internal integration at notion.so/my-integrations</li>
          <li>Copy the integration secret token</li>
          <li>Open the parent page in Notion and copy its page ID from the URL</li>
          <li>Share the parent page with your integration</li>
          <li>Save settings here, then use Export to Notion on any completed meeting</li>
        </ol>
      </Card>
    </div>
  );
}
