import { observer } from "mobx-react";
import type { ICustomPropertyValueInput } from "@plane/types";
import { PropertyValueInput } from "@/components/custom-properties/property-value-input";
import { useCustomProperties } from "@/hooks/store/use-custom-properties";

type Props = {
  workspaceSlug: string;
  projectId: string;
  values: Record<string, string>;
  onChange: (propertyId: string, input: ICustomPropertyValueInput) => void;
  disabled?: boolean;
};

export const CustomPropertiesSection = observer(function CustomPropertiesSection({
  workspaceSlug: _workspaceSlug,
  projectId,
  values,
  onChange,
  disabled,
}: Props) {
  const customPropertiesStore = useCustomProperties();
  const definitions = customPropertiesStore.getActiveDefinitionsForProject(projectId);

  if (!definitions || definitions.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {definitions.map((def) => (
        <div key={def.id} className="flex flex-col gap-1">
          <label className="text-xs font-medium text-secondary">
            {def.name}
            {def.required && <span className="ml-1 text-red-500">*</span>}
          </label>
          <PropertyValueInput
            definition={def}
            value={values[def.id] ?? null}
            onChange={(input) => onChange(def.id, input)}
            disabled={disabled}
          />
        </div>
      ))}
    </div>
  );
});
