import { Info } from "lucide-react";

export function GlobalDisclaimer() {
  return (
    <div className="flex items-center justify-center gap-2 border-b border-border/70 bg-gradient-soft px-4 py-1.5 text-xs text-muted-foreground">
      <Info className="h-3.5 w-3.5 text-primary" />
      <span>AI-generated content may require human review.</span>
    </div>
  );
}
