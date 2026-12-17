import { ChevronRight } from "lucide-react";

interface RouteConnectorProps {
  className?: string;
}

export function RouteConnector({ className = "" }: RouteConnectorProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex min-w-[28px] flex-1 items-center gap-1 px-1 text-terminal/25 ${className}`}
    >
      <span className="h-px flex-1 border-t border-dashed border-current" />
      <ChevronRight className="h-4 w-4 shrink-0 text-amber" strokeWidth={1.4} />
      <span className="h-px flex-1 border-t border-dashed border-current" />
    </div>
  );
}

