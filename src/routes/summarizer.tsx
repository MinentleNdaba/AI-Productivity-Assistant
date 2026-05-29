import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Loader2,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { PromptSection } from "@/components/prompt-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { summarizeNotes } from "@/lib/ai.functions";

type Result = {
  summary: string;
  keyPoints: string[];
  decisions: string[];
  actionItems: { task: string; owner: string; deadline: string }[];
  risks: string[];
};

export const Route = createFileRoute("/summarizer")({
  head: () => ({
    meta: [{ title: "Meeting Notes Summarizer · AI Workplace" }],
  }),
  component: SummarizerPage,
});

const SAMPLE = `Q3 planning sync - Aug 14
Attendees: Priya, Marcus, Lena, Tom
- Marcus shared revenue is up 12% QoQ; churn flat at 4.1%.
- Decision: launch new pricing tier in October; Lena to draft pricing page by Sep 5.
- Tom flagged risk: integrations team is overloaded, may delay Stripe v2.
- Action: Priya to interview 5 enterprise customers before Sep 1.
- Next sync: Aug 28.`;

function SummarizerPage() {
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const mutation = useMutation({
    mutationFn: async () => summarizeNotes({ data: { notes } }) as Promise<Result>,
    onSuccess: (r) => {
      setResult(r);
      toast.success("Summary generated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const onSubmit = () => {
    if (notes.trim().length < 20) {
      toast.error("Paste a longer set of notes (at least 20 characters).");
      return;
    }
    mutation.mutate();
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        icon={<FileText className="h-5 w-5" />}
        title="Meeting Notes Summarizer"
        description="Drop raw notes or a transcript — get a structured recap with decisions and action items."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="shadow-card lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Notes / transcript</CardTitle>
            <Button size="sm" variant="ghost" onClick={() => setNotes(SAMPLE)}>
              Use sample
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              rows={14}
              placeholder="Paste your meeting notes or transcript here…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button
              onClick={onSubmit}
              disabled={mutation.isPending}
              className="w-full bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-90"
            >
              {mutation.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Summarizing…</>
              ) : (
                <><Sparkles className="mr-2 h-4 w-4" /> Summarize</>
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-3">
          {mutation.isPending && (
            <Card className="shadow-card">
              <CardHeader><Skeleton className="h-5 w-32" /></CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          )}

          {!mutation.isPending && !result && (
            <Card className="shadow-card">
              <CardContent className="grid place-items-center py-20 text-center text-sm text-muted-foreground">
                <FileText className="mb-3 h-10 w-10 opacity-40" />
                <p>Your structured summary will appear here.</p>
              </CardContent>
            </Card>
          )}

          {result && !mutation.isPending && (
            <>
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Sparkles className="h-4 w-4 text-primary" /> Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed">{result.summary}</p>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-2">
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Target className="h-4 w-4 text-primary" /> Key points
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc space-y-1.5 pl-5 text-sm">
                      {result.keyPoints?.map((p, i) => <li key={i}>{p}</li>) || <p className="text-muted-foreground">—</p>}
                    </ul>
                  </CardContent>
                </Card>
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <CheckCircle2 className="h-4 w-4 text-success" /> Decisions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc space-y-1.5 pl-5 text-sm">
                      {result.decisions?.map((p, i) => <li key={i}>{p}</li>) || <p className="text-muted-foreground">—</p>}
                    </ul>
                  </CardContent>
                </Card>
              </div>

              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Users className="h-4 w-4 text-primary" /> Action items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {result.actionItems?.length ? (
                    <div className="divide-y">
                      {result.actionItems.map((a, i) => (
                        <div key={i} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                          <p className="text-sm font-medium">{a.task}</p>
                          <div className="flex items-center gap-2">
                            {a.owner && <Badge variant="secondary">{a.owner}</Badge>}
                            {a.deadline && <Badge className="bg-primary/15 text-primary hover:bg-primary/15">{a.deadline}</Badge>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No action items detected.</p>
                  )}
                </CardContent>
              </Card>

              {result.risks?.length ? (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <AlertTriangle className="h-4 w-4 text-warning" /> Risks & concerns
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc space-y-1.5 pl-5 text-sm">
                      {result.risks.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </CardContent>
                </Card>
              ) : null}
            </>
          )}
        </div>
      </div>

      <div className="mt-6">
        <PromptSection
          prompt={`You are an AI meeting assistant. Analyze meeting notes and return a concise summary, key points, decisions, action items with owners and deadlines, and risks. Use bullet points where appropriate. Extract only relevant workplace insights.`}
          why="A defined role plus an explicit output schema (summary, decisions, actions, risks) forces the model to extract structured signal from noisy transcripts, instead of producing prose."
          benefit="Turns hours of meeting notes into a scannable recap your team can act on immediately — fewer dropped follow-ups and clearer accountability."
        />
      </div>
    </div>
  );
}
