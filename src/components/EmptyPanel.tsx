import type { ReactNode } from "react";

interface EmptyPanelProps {
  title: string;
  description: string;
  action?: ReactNode;
  code?: string;
}

export function EmptyPanel({
  title,
  description,
  action,
  code = "NO SIGNAL",
}: EmptyPanelProps) {
  return (
    <div className="border border-terminal/20 bg-chalk/65 p-5 sm:p-7">
      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 bg-terminal/35" aria-hidden="true" />
        <span className="font-mono text-[9px] uppercase tracking-label text-terminal/65">
          {code}
        </span>
      </div>
      <h3 className="mt-3 font-display text-xl font-medium tracking-terminal text-terminal">
        {title}
      </h3>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-terminal/65">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}


