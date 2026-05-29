import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { BookOpen, Lightbulb, Loader2, Search, Sparkles, TrendingUp } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { PromptSection } from "@/components/prompt-section";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { researchTopic } from "@/lib/ai.functions";

type Result = {
  executiveSummary: string;
  keyInsights: string[];
  trends: string[];
  recommendations: string[];
  simplified: string;
};

export const Route = createFileRoute("/research")({
  head: () => ({ meta: [{ title: "AI Research Assistant · AI Workplace" }] }),
  component: ResearchPage,
});

function ResearchPage() {
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const mutation = useMutation({
    mutationFn: async () => researchTopic({ data: { topic } }) as Promise<Result>,
    onSuccess: (r) => {
      setResult(r);
      toast.success("Research complete");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const onSubmit = () => {
    if (topic.trim().length < 5) {
      toast.error("Add a topic, article, or report to analyze.");
      return;
    }
    mutation.mutate();
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        icon={<Search className="h-5 w-5" />}
        title="AI Research Assistant"
        description="Paste a topic, article, or report — get a clean executive briefing."
      />

      <Card className="mb-6 shadow-card">
        <CardHeader><CardTitle>Topic, article, or report</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            rows={6}
            placeholder="e.g. The impact of generative AI on knowledge worker productivity in 2025…"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          <Button
            onClick={onSubmit}
            disabled={mutation.isPending}
            className="bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-90"
          >
            {mutation.isPending ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Researching…</>
            ) : (
              <><Sparkles className="mr-2 h-4 w-4" /> Analyze</>
            )}
          </Button>
        </CardContent>
      </Card>

      {mutation.isPending && (
        <Card className="shadow-card">
          <CardContent className="space-y-2 py-6">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      )}

      {!result && !mutation.isPending && (
        <Card className="shadow-card">
          <CardContent className="grid place-items-center py-20 text-center text-sm text-muted-foreground">
            <BookOpen className="mb-3 h-10 w-10 opacity-40" />
            <p>Your research briefing will appear here.</p>
          </CardContent>
        </Card>
      )}

      {result && !mutation.isPending && (
        <Card className="shadow-card">
          <CardContent className="pt-6">
            <Tabs defaultValue="summary">
              <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5">
                <TabsTrigger value="summary">Summary</TabsTrigger>
                <TabsTrigger value="insights">Insights</TabsTrigger>
                <TabsTrigger value="trends">Trends</TabsTrigger>
                <TabsTrigger value="recs">Recommend</TabsTrigger>
                <TabsTrigger value="simple">Simple</TabsTrigger>
              </TabsList>
              <TabsContent value="summary" className="mt-4">
                <p className="text-sm leading-relaxed">{result.executiveSummary}</p>
              </TabsContent>
              <TabsContent value="insights" className="mt-4">
                <ul className="space-y-2">
                  {result.keyInsights?.map((p, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </TabsContent>
              <TabsContent value="trends" className="mt-4">
                <ul className="space-y-2">
                  {result.trends?.map((p, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </TabsContent>
              <TabsContent value="recs" className="mt-4">
                <ul className="list-decimal space-y-1.5 pl-5 text-sm">
                  {result.recommendations?.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </TabsContent>
              <TabsContent value="simple" className="mt-4">
                <p className="text-sm leading-relaxed">{result.simplified}</p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      <div className="mt-6">
        <PromptSection
          prompt={`You are an AI research assistant. Given a topic/article/report, return an executive summary, key insights, important trends, recommendations, and a simplified explanation for non-experts. Use concise professional language, simplify complex concepts, and focus on actionable insights.`}
          why="Multiple output sections force the model to think in distinct layers (signal, trends, actions, layperson view) rather than producing one undifferentiated paragraph."
          benefit="Compresses hours of reading into a one-page briefing that's ready to share with execs, teammates, or non-technical stakeholders."
        />
      </div>
    </div>
  );
}
