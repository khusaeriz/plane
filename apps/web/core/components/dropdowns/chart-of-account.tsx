import useSWR from "swr";
import { useParams } from "next/navigation";
import { useTranslation } from "@plane/i18n";

type Props = {
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  className?: string;
};

export function ChartOfAccountSelect({ value, onChange, disabled, className = "" }: Props) {
  const { workspaceSlug } = useParams();
  const { t } = useTranslation();

  const { data: accounts } = useSWR(
    workspaceSlug ? `/api/workspaces/${workspaceSlug}/chart-of-accounts/` : null,
    async (url: string) => {
      const res = await fetch(url, { credentials: "include" });
      return res.json();
    }
  );

  return (
    <select
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value || null)}
      disabled={disabled}
      className={`h-7.5 w-full rounded-sm border-[0.5px] border-strong bg-layer-2 px-2 text-body-xs-medium focus:outline-none ${className}`}
    >
      <option value="">{t("common.chart_of_account")}</option>
      {(accounts || []).map((a: { code: string; name: string }, i: number) => (
        <option key={i} value={a.code}>
          {a.code} - {a.name}
        </option>
      ))}
    </select>
  );
}
