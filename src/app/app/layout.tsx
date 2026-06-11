import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { MockModeBanner } from "@/components/app/mock-mode-banner";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <MockModeBanner />
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/app" className="text-lg font-semibold text-gray-900">
              MeetingBrief
            </Link>
            <nav className="hidden items-center gap-6 text-sm text-gray-600 sm:flex">
              <Link href="/app" className="hover:text-gray-900">
                Dashboard
              </Link>
              <Link
                href="/app/settings/integrations"
                className="hover:text-gray-900"
              >
                Integrations
              </Link>
            </nav>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
