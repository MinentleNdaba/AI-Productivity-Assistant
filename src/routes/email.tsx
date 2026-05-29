import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Copy, Loader2, Mail, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { PromptSection } from "@/components/prompt-section";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { generateEmail } from "@/lib/ai.functions";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator · AI Workplace" },
      { name: "description", content: "Generate professional emails with AI." },
    ],
  }),
  component: EmailPage,
});

function EmailPage() {
  const [purpose, setPurpose] = useState("");
  const [audience, setAudience] = useState("client");
  const [tone, setTone] = useState("formal");
  const [result, setResult] = useState<{ subject: string; body: string } | null>(null);

  const mutation = useMutation({
    mutationFn: async () => generateEmail({ data: { purpose, audience, tone } }),
    onSuccess: (r) => {
      setResult(r);
      toast.success("Email drafted");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const onGenerate = () => {
    if (purpose.trim().length < 5) {
      toast.error("Add a bit more detail about the email purpose.");
      return;
    }
    mutation.mutate();
  };

  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        icon={<Mail className="h-5 w-5" />}
        title="Smart Email Generator"
        description="Describe what you need to say — get a polished email in seconds."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="shadow-card lg:col-span-2">
          <CardHeader>
            <CardTitle>Compose</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="purpose">Email purpose</Label>
              <Textarea
                id="purpose"
                rows={5}
                placeholder="e.g. Follow up with Acme Co. about the contract review and propose a meeting next Tuesday."
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Audience</Label>
                <Select value={audience} onValueChange={setAudience}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="client">Client</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="team">Team</SelectItem>
                    <SelectItem value="executive">Executive</SelectItem>
                    <SelectItem value="vendor">Vendor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tone</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="formal">Formal</SelectItem>
                    <SelectItem value="informal">Informal</SelectItem>
                    <SelectItem value="persuasive">Persuasive</SelectItem>
                    <SelectItem value="friendly">Friendly</SelectItem>
                    <SelectItem value="apologetic">Apologetic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              onClick={onGenerate}
              disabled={mutation.isPending}
              className="w-full bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-90"
            >
              {mutation.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating…</>
              ) : (
                <><Sparkles className="mr-2 h-4 w-4" /> Generate email</>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-card lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Generated email</CardTitle>
            {result && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Regenerate
                </Button>
                <Button size="sm" onClick={() => copy(`Subject: ${result.subject}\n\n${result.body}`, "Email")}>
                  <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy all
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent>
            {mutation.isPending && (
              <div className="space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            )}
            {!mutation.isPending && !result && (
              <div className="grid place-items-center py-16 text-center text-sm text-muted-foreground">
                <Mail className="mb-3 h-10 w-10 opacity-40" />
                <p>Your generated email will appear here.</p>
              </div>
            )}
            {result && !mutation.isPending && (
              <div className="space-y-4">
                <div className="rounded-lg border bg-muted/40 p-3">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Subject</Label>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <Input readOnly value={result.subject} className="border-0 bg-transparent px-0 font-medium focus-visible:ring-0" />
                    <Button size="icon" variant="ghost" onClick={() => copy(result.subject, "Subject")}>
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="rounded-lg border bg-card p-4">
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{result.body}</pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <PromptSection
          prompt={`You are a professional workplace communication assistant.
Generate a clear, concise, and professional email based on:
Purpose, Audience, Tone.
Requirements:
- Compelling subject line
- Professional language, clarity & politeness
- Greeting + closing, adapted to audience and tone
Output: Subject line + Email body.`}
          why="Role priming + structured inputs (purpose/audience/tone) keep the model focused and consistent. Explicit output format prevents free-form drift, making results easy to copy and reuse."
          benefit="Cuts email drafting time from minutes to seconds while maintaining a professional, on-brand voice across all recipients."
        />
      </div>
    </div>
  );
}
