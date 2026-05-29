import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { PromptSection } from "@/components/prompt-section";

export const Route = createFileRoute("/prompts")({
  head: () => ({ meta: [{ title: "Prompt Engineering · AI Workplace" }] }),
  component: PromptsPage,
});

const PROMPTS = [
  {
    title: "Smart Email Generator",
    prompt: `You are a professional workplace communication assistant.
Generate a clear, concise, and professional email based on:
Purpose, Audience, Tone.
Output: Subject Line + Email Body.`,
    why: "Role priming plus structured inputs (purpose/audience/tone) and a strict output format keep results consistent and copy-paste ready.",
    benefit: "Drafts polished emails in seconds while maintaining a professional, on-brand voice.",
  },
  {
    title: "Meeting Notes Summarizer",
    prompt: `You are an AI meeting assistant. Analyze meeting notes and provide a concise summary, key points, decisions, action items with owners and deadlines, and risks. Use bullet points where appropriate.`,
    why: "An explicit schema forces extraction of structured signal (decisions, owners, deadlines) instead of producing prose.",
    benefit: "Turns long meetings into a scannable recap. Fewer dropped follow-ups, clearer accountability.",
  },
  {
    title: "AI Task Planner",
    prompt: `You are an AI productivity planner. Given tasks and deadlines, return priority ranking, daily schedule, weekly plan, time optimization tips, and focus areas. Use the Eisenhower urgency/importance matrix.`,
    why: "Anchoring on a real framework (Eisenhower) and requesting structured outputs forces deliberate prioritization.",
    benefit: "Removes daily planning overhead — start each morning with a focused, conflict-free schedule.",
  },
  {
    title: "AI Research Assistant",
    prompt: `You are an AI research assistant. Given a topic, return executive summary, key insights, trends, recommendations, and a simplified explanation for non-experts.`,
    why: "Distinct sections push the model to think in layers (signal, trends, actions, layperson view) instead of one paragraph.",
    benefit: "Compresses hours of reading into a one-page briefing ready to share.",
  },
  {
    title: "AI Chatbot Assistant",
    prompt: `You are an AI Workplace Productivity Assistant. Help professionals manage tasks, improve productivity, draft communication, summarize info, and provide research support. Respond professionally; mention when human review is needed.`,
    why: "Clear scope + behavior rules keep the assistant useful and trustworthy across very different requests.",
    benefit: "A single interface that replaces context-switching between multiple tools.",
  },
];

function PromptsPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        icon={<Sparkles className="h-5 w-5" />}
        title="Prompt Engineering"
        description="The system prompts powering each AI feature, why they work, and the productivity benefit."
      />
      <div className="space-y-5">
        {PROMPTS.map((p) => (
          <div key={p.title}>
            <h2 className="mb-2 text-lg font-semibold">{p.title}</h2>
            <PromptSection prompt={p.prompt} why={p.why} benefit={p.benefit} />
          </div>
        ))}
      </div>
    </div>
  );
}
