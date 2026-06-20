import { useEffect, useMemo } from "react";
import { observer } from "mobx-react";
import type { ECustomPropertyType, ICustomPropertyDefinition, ICustomPropertyValueInput } from "@plane/types";
import { useMember } from "@/hooks/store/use-member";
import { useParams } from "next/navigation";

type Props = {
  definition: ICustomPropertyDefinition;
  value: string | null;
  onChange: (input: ICustomPropertyValueInput) => void;
  disabled?: boolean;
};

const UserPickerInput = observer(function UserPickerInput({ value, onChange, disabled }: {
  value: string | null;
  onChange: (v: string | null) => void;
  disabled?: boolean;
}) {
  const { workspaceSlug, projectId } = useParams();
  const { project: projectMemberStore, getUserDetails } = useMember();

  useEffect(() => {
    if (workspaceSlug && projectId) {
      projectMemberStore.fetchProjectMembers(workspaceSlug.toString(), projectId.toString());
    }
  }, [workspaceSlug, projectId]); // eslint-disable-line react-hooks/exhaustive-deps

  const memberIds = projectId ? projectMemberStore.getProjectMemberIds(projectId.toString(), true) : null;
  const members = useMemo(
    () => (memberIds?.map((id: string) => getUserDetails(id)).filter(Boolean) ?? []) as { id: string; display_name: string }[],
    [memberIds, getUserDetails]
  );

  return (
    <select
      className="w-full rounded-md border border-subtle bg-surface-1 px-2.5 py-1.5 text-sm"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value || null)}
      disabled={disabled}
    >
      <option value="">--</option>
      {members.map((m) => (
        <option key={m.id} value={m.id}>
          {m.display_name}
        </option>
      ))}
    </select>
  );
});

export const PropertyValueInput = function PropertyValueInput({ definition, value, onChange, disabled }: Props) {
  const handleChange = (newValue: string | null) => {
    onChange({
      property: definition.id,
      value: newValue,
    });
  };

  switch (definition.property_type as ECustomPropertyType) {
    case "TEXT":
      return (
        <input
          type="text"
          className="w-full rounded-md border border-subtle bg-surface-1 px-2.5 py-1.5 text-sm"
          value={value ?? ""}
          onChange={(e) => handleChange(e.target.value || null)}
          placeholder={definition.description || definition.name}
          disabled={disabled}
        />
      );

    case "NUMBER":
      return (
        <input
          type="number"
          className="w-full rounded-md border border-subtle bg-surface-1 px-2.5 py-1.5 text-sm"
          value={value ?? ""}
          onChange={(e) => handleChange(e.target.value || null)}
          placeholder={definition.description || definition.name}
          disabled={disabled}
        />
      );

    case "DATE":
      return (
        <input
          type="date"
          className="w-full rounded-md border border-subtle bg-surface-1 px-2.5 py-1.5 text-sm"
          value={value ?? ""}
          onChange={(e) => handleChange(e.target.value || null)}
          disabled={disabled}
        />
      );

    case "BOOLEAN":
      return (
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="size-4 rounded"
            checked={value === "true"}
            onChange={(e) => handleChange(e.target.checked ? "true" : "false")}
            disabled={disabled}
          />
          <span className="text-sm">{definition.name}</span>
        </label>
      );

    case "DROPDOWN":
      return (
        <select
          className="w-full rounded-md border border-subtle bg-surface-1 px-2.5 py-1.5 text-sm"
          value={value ?? ""}
          onChange={(e) => handleChange(e.target.value || null)}
          disabled={disabled}
        >
          <option value="">--</option>
          {definition.options?.map((opt, i) => (
            <option key={opt.name || `opt-${i}`} value={opt.name}>
              {opt.name}
            </option>
          ))}
        </select>
      );

    case "MULTI_SELECT": {
      const selectedValues = value ? value.split(",").filter(Boolean) : [];
      const handleToggle = (optionName: string) => {
        const current = selectedValues.includes(optionName)
          ? selectedValues.filter((v) => v !== optionName)
          : [...selectedValues, optionName];
        handleChange(current.length > 0 ? current.join(",") : null);
      };
      return (
        <div className="flex flex-wrap gap-1.5">
          {definition.options?.map((opt, i) => (
            <button
              key={opt.name || `ms-${i}`}
              type="button"
              className={`rounded-full px-2.5 py-0.5 text-xs border ${
                selectedValues.includes(opt.name)
                  ? "bg-accent text-white border-accent"
                  : "bg-surface-2 border-subtle text-secondary"
              }`}
              onClick={() => handleToggle(opt.name)}
              disabled={disabled}
            >
              {opt.name}
            </button>
          ))}
        </div>
      );
    }

    case "URL":
      return (
        <input
          type="url"
          className="w-full rounded-md border border-subtle bg-surface-1 px-2.5 py-1.5 text-sm"
          value={value ?? ""}
          onChange={(e) => handleChange(e.target.value || null)}
          placeholder={definition.description || "https://"}
          disabled={disabled}
        />
      );

    case "USER":
      return <UserPickerInput value={value} onChange={handleChange} disabled={disabled} />;

    default:
      return null;
  }
};
