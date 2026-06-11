export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export function friendlyStatus(status: string) {
  const map: Record<string, string> = {
    uploaded: "Processing",
    transcribed: "Generating brief",
    completed: "Ready",
    failed: "Failed",
  };
  return map[status] ?? status;
}
