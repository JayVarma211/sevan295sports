import { AlertCircle, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-y border-line py-12 text-center", className)}>
      <p className="font-display text-xl font-bold text-ink">{title}</p>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-soft">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load data",
  description,
  onRetry,
  className,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border border-red-200 bg-red-50/70 p-8 text-center text-red-900",
        className,
      )}
    >
      <AlertCircle className="mx-auto h-6 w-6 text-red-600" />
      <p className="mt-3 font-display text-lg font-bold">{title}</p>
      <p className="mt-1 text-sm text-red-700">{description}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className={buttonStyles({ size: "sm", className: "mt-4" })}>
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      ) : null}
    </div>
  );
}

export function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cn("animate-pulse bg-surface-strong", className)} />;
}
