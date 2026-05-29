import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { CalendarDays, ListChecks, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { PromptSection } from "@/components/prompt-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { planTasks } from "@/lib/ai.functions";

type Task = { title: string; deadline: string; notes: string; status: "todo" | "doing" | "done" };
type Plan = {
  prioritized: { title: string; priority: "High" | "Medium" | "Low"; reason: string }[];
  daily: { time: string; task: string }[];
  weekly: { day: string; focus: string }[];
  tips: string[];
};

export const Route = createFileRoute("/planner")({
  head: () => ({ meta: [{ title: "AI Task Planner · AI Workplace" }] }),
  component: PlannerPage,
});

function priorityBadge(p: string) {
  if (p === "High") return "bg-destructive/15 text-destructive hover:bg-destructive/15";
  if (p === "Medium") return "bg-warning/20 text-warning-foreground hover:bg-warning/20";
  return "bg-success/15 text-success hover:bg-success/15";
}

function PlannerPage() {
  const [tasks, setTasks] = useState<Task[]>([
    { title: "Send Q3 board update", deadline: "Friday", notes: "Include revenue + churn", status: "todo" },
    { title: "Review marketing budget", deadline: "Next Monday", notes: "", status: "todo" },
    { title: "Prep onboarding deck", deadline: "Wed", notes: "For new hires", status: "doing" },
  ]);
  const [plan, setPlan] = useState<Plan | null>(null);

  const mutation = useMutation({
    mutationFn: async () =>
      planTasks({
        data: { tasks: tasks.map((t) => ({ title: t.title, deadline: t.deadline, notes: t.notes })) },
      }) as Promise<Plan>,
    onSuccess: (p) => {
      setPlan(p);
      toast.success("AI plan generated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const addTask = () =>
    setTasks([...tasks, { title: "", deadline: "", notes: "", status: "todo" }]);

  const updateTask = (i: number, patch: Partial<Task>) =>
    setTasks(tasks.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));

  const removeTask = (i: number) => setTasks(tasks.filter((_, idx) => idx !== i));

  const onGenerate = () => {
    const valid = tasks.filter((t) => t.title.trim().length > 0);
    if (!valid.length) {
      toast.error("Add at least one task.");
      return;
    }
    setTasks(valid);
    mutation.mutate();
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        icon={<ListChecks className="h-5 w-5" />}
        title="AI Task Planner"
        description="Add your tasks — the AI prioritizes them and builds a daily and weekly plan."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="shadow-card lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Your tasks</CardTitle>
            <Button size="sm" variant="outline" onClick={addTask}>
              <Plus className="mr-1.5 h-3.5 w-3.5" /> Add
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {tasks.map((t, i) => (
              <div key={i} className="space-y-2 rounded-lg border bg-card/60 p-3">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Task title"
                    value={t.title}
                    onChange={(e) => updateTask(i, { title: e.target.value })}
                  />
                  <Button size="icon" variant="ghost" onClick={() => removeTask(i)}>
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Deadline"
                    value={t.deadline}
                    onChange={(e) => updateTask(i, { deadline: e.target.value })}
                  />
                  <div className="flex gap-1">
                    {(["todo", "doing", "done"] as const).map((s) => (
                      <Button
                        key={s}
                        type="button"
                        size="sm"
                        variant={t.status === s ? "default" : "outline"}
                        className="flex-1 capitalize"
                        onClick={() => updateTask(i, { status: s })}
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>
                <Input
                  placeholder="Notes (optional)"
                  value={t.notes}
                  onChange={(e) => updateTask(i, { notes: e.target.value })}
                />
              </div>
            ))}
            {!tasks.length && (
              <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                No tasks yet. Add one to get started.
              </p>
            )}
            <Button
              onClick={onGenerate}
              disabled={mutation.isPending}
              className="w-full bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-90"
            >
              {mutation.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Planning…</>
              ) : (
                <><Sparkles className="mr-2 h-4 w-4" /> Generate plan</>
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-3">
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

          {!plan && !mutation.isPending && (
            <Card className="shadow-card">
              <CardContent className="grid place-items-center py-20 text-center text-sm text-muted-foreground">
                <CalendarDays className="mb-3 h-10 w-10 opacity-40" />
                <p>Your prioritized plan will appear here.</p>
              </CardContent>
            </Card>
          )}

          {plan && !mutation.isPending && (
            <>
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Prioritized tasks</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {plan.prioritized?.map((p, i) => (
                      <li key={i} className="flex items-start gap-3 rounded-lg border bg-card/50 p-3">
                        <Badge className={priorityBadge(p.priority)}>{p.priority}</Badge>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{p.title}</p>
                          <p className="text-xs text-muted-foreground">{p.reason}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-2">
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base">Today's schedule</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {plan.daily?.map((d, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm">
                          <Badge variant="outline" className="font-mono">{d.time}</Badge>
                          <span>{d.task}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base">Weekly focus</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {plan.weekly?.map((d, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm">
                          <Badge variant="secondary" className="min-w-14 justify-center">{d.day}</Badge>
                          <span>{d.focus}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {plan.tips?.length ? (
                <Card className="shadow-card">
                  <CardHeader><CardTitle className="text-base">Time optimization tips</CardTitle></CardHeader>
                  <CardContent>
                    <ul className="list-disc space-y-1.5 pl-5 text-sm">
                      {plan.tips.map((t, i) => <li key={i}>{t}</li>)}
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
          prompt={`You are an AI productivity planner. Given tasks and deadlines, return priority ranking, daily schedule, weekly plan, time optimization recommendations, and suggested focus areas. Use Eisenhower urgency/importance matrix. Present output in a structured format.`}
          why="Anchoring on a real framework (Eisenhower matrix) and requesting structured outputs forces deliberate prioritization instead of generic to-do reordering."
          benefit="Removes daily planning overhead. Users start each morning with a focused, conflict-free schedule aligned to what actually matters."
        />
      </div>
    </div>
  );
}
