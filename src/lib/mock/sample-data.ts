export const SAMPLE_TRANSCRIPT = `Alex: Thanks everyone for joining. Let's review the Q2 roadmap priorities.

Jordan: We agreed last week to ship the onboarding redesign by June 15. That's still the target.

Alex: Decision confirmed — onboarding redesign ships June 15. Marketing needs assets by June 10.

Sam: I'll own the asset delivery. I can have drafts ready by June 8 for review.

Jordan: One risk — the API latency issue could block the new checklist step. We're seeing 800ms p95.

Alex: Good flag. Jordan, can you investigate caching options this week?

Jordan: Yes, I'll spike a Redis cache layer and report back by Friday.

Alex: For the enterprise pilot, we decided to limit it to three customers until stability improves.

Jordan: Agreed. I'll update the sales team today.

Alex: Anything else? No? Great — I'll send a recap. Thanks all.`;

export const SAMPLE_BRIEF = {
  title: "Q2 Roadmap Sync — Onboarding & Enterprise Pilot",
  meeting_type: "product_sync",
  language: "en" as const,
  summary: {
    short:
      "Team confirmed June 15 ship date for onboarding redesign, assigned marketing assets to Sam, and limited enterprise pilot to three customers while API latency is investigated.",
    detailed: [
      "Onboarding redesign target ship date confirmed as June 15.",
      "Marketing assets needed by June 10; Sam will deliver drafts by June 8.",
      "API latency (800ms p95) flagged as a risk for the new checklist step.",
      "Jordan will spike caching options and report by Friday.",
      "Enterprise pilot capped at three customers until stability improves.",
    ],
  },
  decisions: [
    {
      decision: "Ship onboarding redesign by June 15",
      reason: "Aligns with Q2 roadmap commitment from prior week",
      confidence: "high" as const,
      source_quote: "Decision confirmed — onboarding redesign ships June 15.",
    },
    {
      decision: "Limit enterprise pilot to three customers until stability improves",
      confidence: "high" as const,
      source_quote:
        "we decided to limit it to three customers until stability improves",
    },
  ],
  action_items: [
    {
      task: "Deliver marketing asset drafts for onboarding redesign",
      owner: "Sam",
      due_date: "June 8",
      priority: "high" as const,
      status: "todo" as const,
      source_quote: "I can have drafts ready by June 8 for review",
    },
    {
      task: "Investigate caching options for API latency",
      owner: "Jordan",
      due_date: "Friday",
      priority: "high" as const,
      status: "todo" as const,
      source_quote: "I'll spike a Redis cache layer and report back by Friday",
    },
    {
      task: "Update sales team on enterprise pilot customer limit",
      owner: "Jordan",
      due_date: "not_specified" as const,
      priority: "medium" as const,
      status: "todo" as const,
      source_quote: "I'll update the sales team today",
    },
  ],
  risks: [
    {
      risk: "API latency (800ms p95) may block the new onboarding checklist step",
      severity: "high" as const,
      mitigation: "Jordan investigating caching layer this week",
    },
  ],
  follow_up_email: {
    subject: "Recap: Q2 roadmap sync — onboarding & enterprise pilot",
    body: `Hi team,

Quick recap from today's product sync:

Decisions
• Onboarding redesign ships June 15 (marketing assets due June 10)
• Enterprise pilot limited to 3 customers until stability improves

Action items
• Sam — onboarding marketing asset drafts by June 8
• Jordan — API latency caching spike, report by Friday
• Jordan — update sales on pilot customer cap today

Risk to watch: API latency (800ms p95) on the checklist step.

Thanks,
Alex`,
  },
  notion_markdown: `# Q2 Roadmap Sync — Onboarding & Enterprise Pilot

## Summary
Team confirmed June 15 ship date for onboarding redesign, assigned marketing assets to Sam, and limited enterprise pilot to three customers while API latency is investigated.

## Decisions
- **Ship onboarding redesign by June 15** — Aligns with Q2 roadmap commitment
- **Limit enterprise pilot to three customers** until stability improves

## Action Items
| Task | Owner | Due | Priority |
|------|-------|-----|----------|
| Deliver marketing asset drafts | Sam | June 8 | High |
| Investigate API caching options | Jordan | Friday | High |
| Update sales on pilot limit | Jordan | TBD | Medium |

## Risks
- **API latency (800ms p95)** — may block checklist step; Jordan spiking cache layer

## Follow-up Email
**Subject:** Recap: Q2 roadmap sync — onboarding & enterprise pilot

Hi team, quick recap attached above.`,
};
