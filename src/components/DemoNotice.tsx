import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoNoticeProps {
  title: string;
  body: string;
  className?: string;
}

export function DemoNotice({ title, body, className }: DemoNoticeProps) {
  return (
    <div
      role="note"
      className={cn(
        "demo-pill flex items-start gap-3 rounded-xl px-4 py-3 text-sm leading-relaxed",
        className,
      )}
    >
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 opacity-90">{body}</p>
      </div>
    </div>
  );
}