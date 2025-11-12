// client/src/pages/dashboard.tsx

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, TrendingDown, DollarSign, Target, Users, Activity } from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useCRM } from "@/state/crmStore";
import { loadCollection } from "@/lib/storage";

// ---- helpers ----
const getSelectedCurrency = (): string => {
  try {
    const raw = localStorage.getItem("settings");
    const s = raw ? JSON.parse(raw) : {};
    return (s?.currency || "USD").toString().toUpperCase();
  } catch {
    return "USD";
  }
};
const num = (v: any) => {
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    const n = Number(v.replace(/[^0-9.-]/g, ""));
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
};
const fmtMoney = (n: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: getSelectedCurrency(),
    maximumFractionDigits: 0,
  }).format(Number(n || 0));

// Colors for lead sources pie (keeps your theme tokens)
const PIE_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

// ---- component ----
export default function Dashboard() {
  const {
    state: { opportunities },
  } = useCRM();

  // date filter selector (visual only for now)
  const [range, setRange] = useState("this-month");

  // leads from storage (admin can add via Leads page)
  const [leads, setLeads] = useState<any[]>([]);
  useEffect(() => {
    const l = loadCollection<any>("leads");
    setLeads(l);
  }, []);

  // Derived KPIs from current data
  const {
    kpis,
    pipelineByStage,
    conversionTrend,
    leadSources,
    closingDeals,
  } = useMemo(() => {
    const allOpps = Array.isArray(opportunities) ? opportunities : [];

    const totalPipeline = allOpps.reduce((sum, o: any) => sum + num(o.totalContractValue), 0);

    const activeOpps = allOpps.filter((o: any) => {
      const st = (o.stage || "").toLowerCase();
      return !st.includes("closed");
    }).length;

    const closedWon = allOpps.filter((o: any) => (o.stage || "").toLowerCase() === "closed won").length;
    const totalOpps = allOpps.length || 1;
    const conversion = Math.round((closedWon / totalOpps) * 1000) / 10; // one decimal

    // Pipeline by stage (sum of TCV)
    const stageMap = new Map<string, number>();
    for (const o of allOpps) {
      const st = o.stage || "Unstaged";
      stageMap.set(st, (stageMap.get(st) || 0) + num(o.totalContractValue));
    }
    // prefer this order if present
    const prefOrder = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won"];
    const stageEntries = Array.from(stageMap.entries());
    stageEntries.sort((a, b) => {
      const ai = prefOrder.indexOf(a[0]);
      const bi = prefOrder.indexOf(b[0]);
      if (ai === -1 && bi === -1) return a[0].localeCompare(b[0]);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
    const pipelineData = stageEntries.map(([stage, value]) => ({ stage, value }));

    // Lead sources (group by source)
    const srcMap = new Map<string, number>();
    const sourceData = (Array.isArray(leads) && leads.length ? leads : []).forEach((l: any) => {
      const s = l.source || "Other";
      srcMap.set(s, (srcMap.get(s) || 0) + 1);
    });
    const srcArr = Array.from(srcMap.entries()).map(([name, value], i) => ({
      name,
      value,
      color: PIE_COLORS[i % PIE_COLORS.length],
    }));
    const srcForChart = srcArr.length
      ? srcArr
      : [
          { name: "Website", value: 35, color: PIE_COLORS[0] },
          { name: "Referral", value: 28, color: PIE_COLORS[1] },
          { name: "LinkedIn", value: 22, color: PIE_COLORS[2] },
          { name: "Cold Outreach", value: 15, color: PIE_COLORS[3] },
        ];

    // Closing this month: estCloseDate in current month
    const now = new Date();
    const m = now.getMonth();
    const y = now.getFullYear();
    const closing = allOpps
      .filter((o: any) => {
        const d = o.estCloseDate ? new Date(o.estCloseDate) : null;
        return d && d.getMonth() === m && d.getFullYear() === y;
      })
      .sort((a: any, b: any) => num(b.probability) - num(a.probability))
      .slice(0, 5)
      .map((o: any) => ({
        id: o.opportunityId,
        name: o.opportunityName,
        value: fmtMoney(num(o.totalContractValue)),
        closeDate: o.estCloseDate || "",
        probability: `${num(o.probability)}%`,
      }));

    // Conversion trend – keep your visual with light dummy trend for now
    const trend = [
      { month: "Jan", rate: 18 },
      { month: "Feb", rate: 21 },
      { month: "Mar", rate: 19 },
      { month: "Apr", rate: 23 },
      { month: "May", rate: 25 },
      { month: "Jun", rate: Math.max(10, Math.min(95, conversion)) },
    ];

    const kpis = [
      { title: "Total Pipeline Value", value: fmtMoney(totalPipeline), change: "+—", trend: "up", icon: DollarSign },
      { title: "Active Opportunities", value: String(activeOpps), change: "+—", trend: "up", icon: Target },
      { title: "Leads This Month", value: String((Array.isArray(leads) && leads.length) || 0), change: "+—", trend: "up", icon: Users },
      { title: "Conversion Rate", value: `${conversion}%`, change: "+—", trend: conversion >= 25 ? "up" : "down", icon: Activity },
    ] as const;

    return {
      kpis,
      pipelineByStage: pipelineData.length ? pipelineData : [
        { stage: "Prospecting", value: 450000 },
        { stage: "Qualification", value: 620000 },
        { stage: "Proposal", value: 780000 },
        { stage: "Negotiation", value: 340000 },
        { stage: "Closed Won", value: 210000 },
      ],
      conversionTrend: trend,
      leadSources: srcForChart,
      closingDeals: closing.length ? closing : [
        { id: "OPP-1042", name: "Azure Migration - TechCorp", value: fmtMoney(125000), closeDate: "Jun 15, 2025", probability: "90%" },
        { id: "OPP-1038", name: "IT Infrastructure Upgrade", value: fmtMoney(89500), closeDate: "Jun 20, 2025", probability: "85%" },
        { id: "OPP-1045", name: "Cloud Security Solution", value: fmtMoney(67200), closeDate: "Jun 28, 2025", probability: "75%" },
      ],
    };
  }, [opportunities, leads, range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">DashboardTest</h1>
          <p className="text-sm text-muted-foreground">Overview of your sales performance</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="w-40" data-testid="select-date-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="this-quarter">This Quarter</SelectItem>
              <SelectItem value="this-year">This Year</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((metric) => (
          <Card key={metric.title}>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
              <metric.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div
                className="text-2xl font-bold"
                data-testid={`text-${metric.title.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {metric.value}
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                {metric.trend === "up" ? (
                  <TrendingUp className="h-3 w-3 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-500" />
                )}
                <span className={metric.trend === "up" ? "text-green-500" : "text-red-500"}>
                  {metric.change}
                </span>
                <span>from last month</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pipeline Value by Stage</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={pipelineByStage}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="stage" tick={{ fill: "hsl(var(--foreground))" }} fontSize={12} />
                <YAxis tick={{ fill: "hsl(var(--foreground))" }} fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--popover))", border: "1px solid hsl(var(--border))" }} />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Conversion Rate Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={conversionTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fill: "hsl(var(--foreground))" }} fontSize={12} />
                <YAxis tick={{ fill: "hsl(var(--foreground))" }} fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--popover))", border: "1px solid hsl(var(--border))" }} />
                <Line type="monotone" dataKey="rate" stroke="hsl(var(--chart-2))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Lead Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={leadSources} cx="50%" cy="50%" innerRadius={60} outerRadius={80} dataKey="value">
                  {leadSources.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {leadSources.map((source) => (
                <div key={source.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: source.color }} />
                    <span>{source.name}</span>
                  </div>
                  <span className="font-medium">{source.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
            <CardTitle>Deals Closing This Month</CardTitle>
            <Button variant="outline" size="sm" data-testid="button-view-all-deals">
              View All
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {closingDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium" data-testid={`text-deal-${deal.id}`}>
                      {deal.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {deal.id} · Close: {deal.closeDate}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-semibold">{deal.value}</p>
                    <p className="text-xs text-muted-foreground">{deal.probability} probability</p>
                  </div>
                </div>
              ))}
              {!closingDeals.length && <p className="text-sm text-muted-foreground">No deals closing this month.</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
