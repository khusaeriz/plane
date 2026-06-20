import { observer } from "mobx-react";
import type { IIssueCustomPropertyValue } from "@plane/types";
import { PropertyValueDisplay } from "@/components/custom-properties/property-value-display";
import { useCustomProperties } from "@/hooks/store/use-custom-properties";

type Props = {
  workspaceSlug: string;
  projectId: string;
  customPropertyValues: IIssueCustomPropertyValue[] | undefined;
};

export const CustomPropertiesDetailSection = observer(function CustomPropertiesDetailSection({
  workspaceSlug: _workspaceSlug,
  projectId,
  customPropertyValues,
}: Props) {
  const customPropertiesStore = useCustomProperties();
  const definitions = customPropertiesStore.getActiveDefinitionsForProject(projectId);

  if (!definitions || definitions.length === 0) return null;
  if (!customPropertyValues || customPropertyValues.length === 0) return null;

  const valueMap = new Map(customPropertyValues.map((v) => [v.property, v.value]));

  return (
    <>
      {definitions.map((def) => {
        const value = valueMap.get(def.id) ?? null;
        return (
          <div key={def.id} className="flex flex-col gap-1 py-1 px-2">
            <span className="text-xs font-medium text-secondary">{def.name}</span>
            <PropertyValueDisplay definition={def} value={value} />
          </div>
        );
      })}
    </>
  );
});
