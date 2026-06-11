import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="border-b border-gray-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <span className="text-lg font-semibold">MeetingBrief</span>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Log in
            </Link>
            <Link href="/signup">
              <Button size="sm">Try MeetingBrief</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-sm font-medium text-indigo-600">
            Meeting handoffs in minutes
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Turn meeting recordings into ready-to-send follow-ups.
          </h1>
          <p className="mt-6 text-lg text-gray-600">
            Upload an mp3 and get a summary, action items, follow-up email, and
            Notion notes in minutes.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signup">
              <Button size="lg">Try MeetingBrief</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="secondary">
                Log in
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-gray-100 bg-gray-50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-semibold">How it works</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "1",
                title: "Upload recording",
                body: "Drop an mp3, m4a, wav, or webm from Zoom, Meet, or your phone.",
              },
              {
                step: "2",
                title: "AI processing",
                body: "We transcribe the call and extract decisions, action items, and risks.",
              },
              {
                step: "3",
                title: "Ship the handoff",
                body: "Copy the follow-up email or export structured notes to Notion.",
              },
            ].map((item) => (
              <Card key={item.step}>
                <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-semibold">Example output</h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <Card>
              <h3 className="font-semibold">Executive summary</h3>
              <p className="mt-3 text-sm text-gray-600">
                Team confirmed June 15 ship date for onboarding redesign and
                capped enterprise pilot at three customers while API latency is
                investigated.
              </p>
            </Card>
            <Card>
              <h3 className="font-semibold">Follow-up email</h3>
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-xs text-gray-700">
                {`Subject: Recap — Q2 roadmap sync

Hi team,
• Onboarding redesign ships June 15
• Sam — asset drafts by June 8
• Jordan — latency spike by Friday`}
              </pre>
            </Card>
          </div>
        </div>
      </section>

      <section className="border-t border-gray-100 bg-gray-50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-semibold">Who it is for</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Product team leads",
                body: "Turn sync recordings into decisions, owners, and next steps your team can act on.",
              },
              {
                title: "Sales & account managers",
                body: "Generate polished client follow-ups without re-listening to the full call.",
              },
              {
                title: "Personal call notes",
                body: "Capture important conversations with a lightweight summary and action list.",
              },
            ].map((item) => (
              <Card key={item.title}>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-semibold">Pricing</h2>
          <p className="mt-4 text-gray-600">
            MVP pricing coming soon. Start free while we refine the workflow.
          </p>
          <Card className="mt-8 text-left">
            <div className="flex items-baseline justify-between">
              <div>
                <h3 className="text-lg font-semibold">Starter</h3>
                <p className="text-sm text-gray-500">For individuals and small teams</p>
              </div>
              <p className="text-3xl font-bold">$0</p>
            </div>
            <ul className="mt-6 space-y-2 text-sm text-gray-600">
              <li>• Manual audio upload</li>
              <li>• Summary, decisions, and action items</li>
              <li>• Follow-up email and Notion export</li>
            </ul>
          </Card>
        </div>
      </section>

      <section className="border-t border-gray-100 bg-gray-50 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-semibold">FAQ</h2>
          <div className="mt-10 space-y-6">
            {[
              {
                q: "What file formats are supported?",
                a: "mp3, m4a, wav, and webm uploads are supported in the MVP.",
              },
              {
                q: "How long does processing take?",
                a: "Most recordings process in a few minutes depending on length.",
              },
              {
                q: "Can I export to Notion?",
                a: "Yes. Connect a Notion integration token and parent page in Settings.",
              },
              {
                q: "Do you invent action items?",
                a: "No. MeetingBrief only extracts tasks explicitly discussed in the recording.",
              },
            ].map((item) => (
              <div key={item.q}>
                <h3 className="font-medium text-gray-900">{item.q}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <p className="text-sm text-gray-500">© {new Date().getFullYear()} MeetingBrief</p>
          <Link href="/signup">
            <Button>Try MeetingBrief</Button>
          </Link>
        </div>
      </footer>
    </div>
  );
}
