import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Eye, Lock, Scale, ShieldCheck, UserCheck } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/responsible-ai")({
  head: () => ({ meta: [{ title: "Responsible AI · AI Workplace" }] }),
  component: ResponsiblePage,
});

const items = [
  {
    icon: AlertTriangle,
    color: "text-warning",
    title: "AI limitations",
    body: "AI models can be confidently wrong. Outputs may contain factual errors, outdated information, or fabricated details. Always verify critical content against trusted sources.",
  },
  {
    icon: UserCheck,
    color: "text-primary",
    title: "Human verification",
    body: "A human should review AI-generated content before sending external communications, making business decisions, or sharing with stakeholders. The AI is a copilot, not an autopilot.",
  },
  {
    icon: Scale,
    color: "text-chart-2",
    title: "Ethical use",
    body: "Use AI to augment your work, not to misrepresent it. Disclose AI assistance where appropriate, especially in academic, legal, or regulated contexts.",
  },
  {
    icon: Eye,
    color: "text-chart-3",
    title: "Bias awareness",
    body: "Training data can encode social, cultural, and historical biases. Review outputs for stereotyping, exclusion, or unfair framing — particularly in hiring, evaluations, and customer communication.",
  },
  {
    icon: Lock,
    color: "text-success",
    title: "Data privacy",
    body: "Avoid pasting personally identifiable information, confidential business data, credentials, or regulated data (PHI, PCI) into AI tools unless your organization has approved it.",
  },
];

function ResponsiblePage() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        icon={<ShieldCheck className="h-5 w-5" />}
        title="Responsible AI"
        description="Guidelines for using this assistant safely, ethically, and effectively."
      />

      <Card className="mb-6 border-warning/40 bg-warning/5 shadow-card">
        <CardContent className="flex items-start gap-3 py-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
          <p className="text-sm">
            <span className="font-semibold">Reminder:</span> AI-generated content may require human review. Treat outputs as
            a starting point, not a final answer.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((it) => (
          <Card key={it.title} className="shadow-card transition-all hover:-translate-y-0.5 hover:shadow-glow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <it.icon className={`h-4 w-4 ${it.color}`} /> {it.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{it.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
