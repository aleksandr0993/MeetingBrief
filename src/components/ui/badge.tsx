import { cn } from "@/lib/utils";

const colors = {
  gray: "bg-gray-100 text-gray-700",
  green: "bg-green-100 text-green-800",
  yellow: "bg-yellow-100 text-yellow-800",
  red: "bg-red-100 text-red-800",
  blue: "bg-blue-100 text-blue-800",
  indigo: "bg-indigo-100 text-indigo-800",
} as const;

export function Badge({
  children,
  color = "gray",
  className,
}: {
  children: React.ReactNode;
  color?: keyof typeof colors;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        colors[color],
        className
      )}
    >
      {children}
    </span>
  );
}

export function statusColor(status: string): keyof typeof colors {
  switch (status) {
    case "completed":
      return "green";
    case "failed":
      return "red";
    case "transcribed":
    case "uploaded":
      return "yellow";
    default:
      return "gray";
  }
}
