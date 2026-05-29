import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, Sparkles, Zap } from "lucide-react";

export function PromptSection({
  prompt,
  why,
  benefit,
}: {
  prompt: string;
  why: string;
  benefit: string;
}) {
  return (
    <Card className="border-dashed bg-gradient-soft/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" /> Prompt Engineering
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div>
          <p className="mb-1 font-medium">Prompt Used</p>
          <pre className="whitespace-pre-wrap rounded-md bg-muted/60 p-3 text-xs text-muted-foreground">
{prompt}
          </pre>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border bg-card p-3">
            <p className="mb-1 flex items-center gap-1.5 font-medium">
              <Lightbulb className="h-3.5 w-3.5 text-warning" /> Why this prompt works
            </p>
            <p className="text-xs text-muted-foreground">{why}</p>
          </div>
          <div className="rounded-md border bg-card p-3">
            <p className="mb-1 flex items-center gap-1.5 font-medium">
              <Zap className="h-3.5 w-3.5 text-primary" /> AI Productivity Benefit
            </p>
            <p className="text-xs text-muted-foreground">{benefit}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
