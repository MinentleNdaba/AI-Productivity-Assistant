import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const DEFAULT_MODEL = "google/gemini-2.5-flash";

async function callAI(opts: {
  system: string;
  user: string;
  model?: string;
}): Promise<string> {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("LOVABLE_API_KEY is not configured");

  const res = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: opts.model ?? DEFAULT_MODEL,
      messages: [
        { role: "system", content: opts.system },
        { role: "user", content: opts.user },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 429) throw new Error("Rate limit exceeded. Please try again in a moment.");
    if (res.status === 402) throw new Error("AI credits exhausted. Please add credits in your workspace.");
    throw new Error(`AI gateway error (${res.status}): ${text.slice(0, 200)}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

/* ------------------------------ Email ------------------------------- */
export const generateEmail = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      purpose: z.string().min(3).max(2000),
      audience: z.string().min(2).max(100),
      tone: z.string().min(2).max(50),
    }),
  )
  .handler(async ({ data }) => {
    const system = `You are a professional workplace communication assistant.
Generate a clear, concise, and professional email.
Always respond in this exact format:
Subject: <one line subject>

<email body with greeting, body paragraphs, and sign-off>`;
    const user = `Purpose: ${data.purpose}
Audience: ${data.audience}
Tone: ${data.tone}

Requirements:
- Compelling subject line
- Professional workplace language
- Proper greeting and closing
- Adapt wording to the audience and tone`;
    const content = await callAI({ system, user });
    const match = content.match(/Subject:\s*(.+?)\n([\s\S]+)/i);
    const subject = match?.[1]?.trim() ?? "Follow Up";
    const body = match?.[2]?.trim() ?? content.trim();
    return { subject, body };
  });

/* --------------------------- Summarizer ----------------------------- */
export const summarizeNotes = createServerFn({ method: "POST" })
  .inputValidator(z.object({ notes: z.string().min(20).max(20000) }))
  .handler(async ({ data }) => {
    const system = `You are an AI meeting assistant. Analyze meeting notes and return STRICT JSON with this schema:
{
 "summary": string,
 "keyPoints": string[],
 "decisions": string[],
 "actionItems": { "task": string, "owner": string, "deadline": string }[],
 "risks": string[]
}
Return only JSON, no markdown.`;
    const content = await callAI({ system, user: data.notes });
    const cleaned = content.replace(/```json|```/g, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      return {
        summary: cleaned.slice(0, 800),
        keyPoints: [],
        decisions: [],
        actionItems: [],
        risks: [],
      };
    }
  });

/* ----------------------------- Planner ------------------------------ */
export const planTasks = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      tasks: z
        .array(
          z.object({
            title: z.string().min(1).max(200),
            deadline: z.string().max(50).optional().default(""),
            notes: z.string().max(500).optional().default(""),
          }),
        )
        .min(1)
        .max(30),
    }),
  )
  .handler(async ({ data }) => {
    const system = `You are an AI productivity planner. Return STRICT JSON:
{
 "prioritized": { "title": string, "priority": "High"|"Medium"|"Low", "reason": string }[],
 "daily": { "time": string, "task": string }[],
 "weekly": { "day": string, "focus": string }[],
 "tips": string[]
}
Use Eisenhower urgency/importance matrix logic. Only JSON, no markdown.`;
    const user = `Tasks:\n${data.tasks
      .map((t, i) => `${i + 1}. ${t.title} (deadline: ${t.deadline || "n/a"}) ${t.notes ? "- " + t.notes : ""}`)
      .join("\n")}`;
    const content = await callAI({ system, user });
    const cleaned = content.replace(/```json|```/g, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      return { prioritized: [], daily: [], weekly: [], tips: [cleaned.slice(0, 500)] };
    }
  });

/* ----------------------------- Research ----------------------------- */
export const researchTopic = createServerFn({ method: "POST" })
  .inputValidator(z.object({ topic: z.string().min(5).max(8000) }))
  .handler(async ({ data }) => {
    const system = `You are an AI research assistant. Return STRICT JSON:
{
 "executiveSummary": string,
 "keyInsights": string[],
 "trends": string[],
 "recommendations": string[],
 "simplified": string
}
Only JSON, no markdown.`;
    const content = await callAI({ system, user: data.topic });
    const cleaned = content.replace(/```json|```/g, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      return {
        executiveSummary: cleaned.slice(0, 600),
        keyInsights: [],
        trends: [],
        recommendations: [],
        simplified: "",
      };
    }
  });

/* ------------------------------- Chat ------------------------------- */
export const chatWithAssistant = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      messages: z
        .array(
          z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string().min(1).max(8000),
          }),
        )
        .min(1)
        .max(40),
    }),
  )
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("LOVABLE_API_KEY is not configured");
    const res = await fetch(GATEWAY_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: [
          {
            role: "system",
            content: `You are an AI Workplace Productivity Assistant. Help professionals manage tasks, improve productivity, draft workplace communication, summarize information, and provide research support.
Respond professionally and concisely. Suggest productivity improvements where useful. Mention when human review may be needed for important decisions.`,
          },
          ...data.messages,
        ],
      }),
    });
    if (!res.ok) {
      if (res.status === 429) throw new Error("Rate limit exceeded. Try again shortly.");
      if (res.status === 402) throw new Error("AI credits exhausted.");
      throw new Error(`AI gateway error (${res.status})`);
    }
    const json = await res.json();
    return { reply: json.choices?.[0]?.message?.content ?? "" };
  });
