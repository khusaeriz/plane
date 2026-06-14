import { useState } from "react";
import useSWR from "swr";
import { useParams } from "next/navigation";
import { PieChart } from "@plane/propel/charts/pie-chart";
import { useTranslation } from "@plane/i18n";

type BudgetData = { key: string; name: string; value: number };

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#06B6D4", "#F97316"];

const fetcher = (url: string) => fetch(url, { credentials: "include" }).then((r) => { if (!r.ok) throw new Error(r.statusText); return r.json(); });

export function BudgetAnalytics({ projectId, groupBy: forcedGroupBy }: { projectId?: string; groupBy?: "project" | "chart_of_account" }) {
  const routeParams = useParams();
  const workspaceSlug = (routeParams as any).workspaceSlug;
  const { t } = useTranslation();
  const [groupBy, setGroupBy] = useState<"project" | "chart_of_account">(forcedGroupBy || "chart_of_account");
  const [coaFilter, setCoaFilter] = useState("");
  const [fiscalYearFilter, setFiscalYearFilter] = useState("");

  const { data: coaList } = useSWR<string[]>(
    workspaceSlug ? `/api/workspaces/${workspaceSlug}/budget-coa-list/` : null,
    fetcher
  );
  const { data: fiscalYears } = useSWR<string[]>(
    workspaceSlug ? `/api/workspaces/${workspaceSlug}/budget-fiscal-year-list/` : null,
    fetcher
  );

  const searchParams = new URLSearchParams({ group_by: groupBy });
  if (coaFilter) searchParams.set("coa", coaFilter);
  if (projectId) searchParams.set("project_id", projectId);
  if (fiscalYearFilter) searchParams.set("fiscal_year", fiscalYearFilter);
  const { data, error } = useSWR<BudgetData[]>(
    workspaceSlug ? `/api/workspaces/${workspaceSlug}/budget-analytics/?${searchParams}` : null,
    fetcher
  );

  const chartData = ((data || []) as BudgetData[])
    .filter((d) => typeof d.value === "number" && d.value > 0)
    .map((d) => ({ ...d, value: Number(d.value), count: Number(d.value) }));
  const total = chartData.reduce((s, d) => s + d.value, 0);

  const fmt = (n: number) => {
    if (!n && n !== 0) return "0";
    return n.toLocaleString("id-ID");
  };


  return (
    <div className="rounded-lg border border-subtle bg-surface-1 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-body-sm-medium">{t("common.budget")} Analytics</h3>
        <div className="flex gap-2">
          <select value={fiscalYearFilter} onChange={(e) => setFiscalYearFilter(e.target.value)} className="rounded-sm border-[0.5px] border-strong bg-layer-2 px-2 py-0.5 text-xs">
            <option value="">All FY</option>
            {(fiscalYears || []).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <select
            value={coaFilter}
            onChange={(e) => setCoaFilter(e.target.value)}
            className="rounded-sm border-[0.5px] border-strong bg-layer-2 px-2 py-0.5 text-xs"
          >
            <option value="">All COA</option>
            {(coaList || []).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {!projectId && !forcedGroupBy && (
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as any)}
              className="rounded-sm border-[0.5px] border-strong bg-layer-2 px-2 py-0.5 text-xs"
            >
              <option value="project">By Project</option>
              <option value="chart_of_account">By COA</option>
            </select>
          )}
        </div>
      </div>
      {error ? (
        <p className="py-8 text-center text-xs text-red-500">Failed to load budget data.</p>
      ) : chartData.length > 0 ? (
        <PieChart
          data={chartData}
          dataKey="value"
          showLabel
          showTooltip
          tooltipLabel="Budget"
          customLabel={(val: number) => {
            const n = Number(val) || 0;
            return total > 0 ? `${((n / total) * 100).toFixed(1)}%` : "0%";
          }}
          centerLabel={{ fill: "var(--text-color-secondary)", text: fmt(total) }}
          legend={{ layout: "horizontal", align: "center", verticalAlign: "bottom" }}
          className="h-80 w-full"
            cells={chartData.map((d, i) => ({
              key: d.name,
              fill: COLORS[i % COLORS.length],
            }))}
        />
      ) : (
        <p className="py-8 text-center text-xs text-secondary">No budget data yet. Add budget values to work items.</p>
      )}
    </div>
  );
}
