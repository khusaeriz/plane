import { useState } from "react";
import useSWR from "swr";
import { useParams } from "next/navigation";
import { PieChart } from "@plane/propel/charts/pie-chart";
import { Button } from "@plane/propel/button";
import { ModalCore, EModalPosition, EModalWidth } from "@plane/ui";
import { useTranslation } from "@plane/i18n";

type BudgetData = { label: string; value: number };
const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#06B6D4", "#F97316"];

export function BudgetAnalyticsModal({ isOpen, onClose, projectId }: { isOpen: boolean; onClose: () => void; projectId?: string }) {
  const { workspaceSlug } = useParams();
  const { t } = useTranslation();
  const [groupBy, setGroupBy] = useState<"project" | "chart_of_account">(projectId ? "chart_of_account" : "project");
  const [coaFilter, setCoaFilter] = useState("");

  const { data: coaList } = useSWR<string[]>(
    isOpen ? `/api/workspaces/${workspaceSlug}/budget-coa-list/` : null,
    (url) => fetch(url, { credentials: "include" }).then((r) => r.json())
  );

  const params = new URLSearchParams({ group_by: groupBy });
  if (coaFilter) params.set("coa", coaFilter);
  if (projectId) params.set("project_id", projectId);
  const { data } = useSWR<BudgetData[]>(
    isOpen ? `/api/workspaces/${workspaceSlug}/budget-analytics/?${params}` : null,
    (url) => fetch(url, { credentials: "include" }).then((r) => r.json())
  );

  const chartData = ((data || []) as BudgetData[])
    .filter((d) => typeof d.value === "number" && d.value > 0)
    .map((d) => ({ ...d, value: Number(d.value), count: Number(d.value) }));
  const total = chartData.reduce((s, d) => s + d.value, 0);
  const fmt = (n: number) => n ? n.toLocaleString("id-ID") : "0";

  return (
    <ModalCore isOpen={isOpen} position={EModalPosition.CENTER} width={EModalWidth.XL} onClose={onClose}>
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-body-lg-medium">{t("common.budget")} Analytics</h2>
          <div className="flex gap-2">
            <select value={coaFilter} onChange={(e) => setCoaFilter(e.target.value)} className="rounded-sm border-[0.5px] border-strong bg-layer-2 px-2 py-0.5 text-xs">
              <option value="">All COA</option>
              {(coaList || []).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {!projectId && (
              <select value={groupBy} onChange={(e) => setGroupBy(e.target.value as any)} className="rounded-sm border-[0.5px] border-strong bg-layer-2 px-2 py-0.5 text-xs">
                <option value="project">By Project</option>
                <option value="chart_of_account">By COA</option>
              </select>
            )}
          </div>
        </div>
        {chartData.length > 0 ? (
          <div className="flex justify-center" style={{ height: 350 }}>
            <PieChart data={chartData} dataKey="value" showLabel showTooltip tooltipLabel="Budget" customLabel={(v: number) => { const n = Number(v)||0; return total>0 ? `${((n/total)*100).toFixed(1)}%` : "0%"; }} centerLabel={{ fill: "var(--text-color-secondary)", text: fmt(total) }} legend={{ layout: "horizontal", align: "center", verticalAlign: "bottom" }} className="w-full" cells={chartData.map((d, i) => ({ key: d.name, fill: COLORS[i % COLORS.length] }))} />
          </div>
        ) : (
          <div className="py-16 text-center text-sm text-secondary">No budget data yet.</div>
        )}
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" size="sm" onClick={onClose}>Close</Button>
        </div>
      </div>
    </ModalCore>
  );
}
