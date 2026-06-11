import { isMockMode } from "@/lib/env";

export function MockModeBanner() {
  if (!isMockMode()) return null;

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
      Mock mode active — using sample transcript and brief because API keys are
      missing. Set OPENAI_API_KEY and ANTHROPIC_API_KEY to enable live
      processing.
    </div>
  );
}
