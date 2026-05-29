import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowUpRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  ListChecks,
  Search,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · AI Workplace" },
      { name: "description", content: "Your AI productivity overview at a glance." },
    ],
  }),
  component: Dashboard,
});

const weekly = [
  { day: "Mon", focus: 4.2, tasks: 6 },
  { day: "Tue", focus: 5.8, tasks: 9 },
  { day: "Wed", focus: 3.6, tasks: 5 },
  { day: "Thu", focus: 6.4, tasks: 11 },
  { day: "Fri", focus: 5.1, tasks: 8 },
  { day: "Sat", focus: 2.1, tasks: 3 },
  { day: "Sun", focus: 1.4, tasks: 2 },
];

const usage = [
  { name: "Email", value: 38 },
  { name: "Notes", value: 26 },
  { name: "Planner", value: 19 },
  { name: "Research", value: 14 },
  { name: "Chat", value: 31 },
];

const activity = [
  { icon: Mail, label: "Drafted client follow-up email", time: "2m ago", tag: "Email" },
  { icon: FileText, label: "Summarized Q3 strategy meeting", time: "1h ago", tag: "Notes" },
  { icon: ListChecks, label: "Re-prioritized 8 tasks", time: "3h ago", tag: "Planner" },
  { icon: Search, label: "Researched 'AI in HR analytics'", time: "Yesterday", tag: "Research" },
];

const upcoming = [
  { task: "Send proposal to Acme Co.", due: "Today, 4:00 PM", priority: "High" },
  { task: "Review marketing analytics deck", due: "Tomorrow, 10:00 AM", priority: "Medium" },
  { task: "1:1 with engineering lead", due: "Thu, 2:30 PM", priority: "Low" },
  { task: "Quarterly OKR planning", due: "Fri, 9:00 AM", priority: "High" },
];

const stats = [
  { label: "Tasks completed", value: "128", delta: "+12%", icon: CheckCircle2, accent: "text-success" },
  { label: "Hours saved", value: "42h", delta: "+8h", icon: Clock, accent: "text-primary" },
  { label: "AI requests", value: "1,284", delta: "+24%", icon: Bot, accent: "text-chart-2" },
  { label: "Focus score", value: "86", delta: "+5", icon: TrendingUp, accent: "text-warning" },
];

const tools = [
  { to: "/email", title: "Smart Email", desc: "Draft polished emails in seconds.", icon: Mail },
  { to: "/summarizer", title: "Meeting Notes", desc: "Extract decisions & action items.", icon: FileText },
  { to: "/planner", title: "Task Planner", desc: "AI-prioritized daily plan.", icon: ListChecks },
  { to: "/research", title: "Research", desc: "Summaries & insights on any topic.", icon: Search },
  { to: "/chat", title: "Chat Assistant", desc: "Your always-on productivity copilot.", icon: Bot },
];

function Dashboard() {
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        icon={<Sparkles className="h-5 w-5" />}
        title="Welcome back"
        description="Here's a snapshot of your AI-powered productivity this week."
        actions={
          <Button asChild className="bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-90">
            <Link to="/chat">
              <Zap className="mr-2 h-4 w-4" /> Ask AI
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="shadow-card transition-all hover:-translate-y-0.5 hover:shadow-glow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {s.label}
              </CardTitle>
              <s.icon className={`h-4 w-4 ${s.accent}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">{s.value}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                <span className="text-success">{s.delta}</span> vs last week
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="shadow-card lg:col-span-2">
          <CardHeader>
            <CardTitle>Weekly productivity</CardTitle>
            <CardDescription>Focus hours and tasks completed per day</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekly} margin={{ left: -16, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="focus"
                  stroke="var(--color-chart-1)"
                  strokeWidth={2}
                  fill="url(#focusGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>AI usage</CardTitle>
            <CardDescription>Requests by tool this week</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usage} margin={{ left: -16, right: 8, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="value" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> Recent AI activity
              </CardTitle>
              <CardDescription>What your assistant did lately</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {activity.map((a) => (
                <li key={a.label} className="flex items-center gap-3 py-3">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <a.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{a.label}</p>
                    <p className="text-xs text-muted-foreground">{a.time}</p>
                  </div>
                  <Badge variant="secondary" className="rounded-full">{a.tag}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-primary" /> Upcoming
            </CardTitle>
            <CardDescription>Tasks and deadlines for the week</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {upcoming.map((u) => (
                <li
                  key={u.task}
                  className="flex items-center justify-between rounded-lg border bg-card/50 p-3"
                >
                  <div>
                    <p className="text-sm font-medium">{u.task}</p>
                    <p className="text-xs text-muted-foreground">{u.due}</p>
                  </div>
                  <Badge
                    className={
                      u.priority === "High"
                        ? "bg-destructive/15 text-destructive hover:bg-destructive/15"
                        : u.priority === "Medium"
                        ? "bg-warning/20 text-warning-foreground hover:bg-warning/20"
                        : "bg-success/15 text-success hover:bg-success/15"
                    }
                  >
                    {u.priority}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-lg font-semibold">Jump into a tool</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {tools.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className="group rounded-xl border bg-card p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-glow"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-brand text-primary-foreground">
                  <t.icon className="h-4 w-4" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              <p className="text-sm font-semibold">{t.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
