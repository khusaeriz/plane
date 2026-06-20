import { observer } from "mobx-react";
import type { ICustomPropertyValueInput } from "@plane/types";
import { CustomPropertiesSection } from "@/components/custom-properties/custom-properties-section";
import { useIssueModal } from "@/hooks/context/use-issue-modal";

export type TWorkItemModalAdditionalPropertiesProps = {
  isDraft?: boolean;
  projectId: string | null;
  workItemId: string | undefined;
  workspaceSlug: string;
};

export const WorkItemModalAdditionalProperties = observer(function WorkItemModalAdditionalProperties({
  projectId,
  workspaceSlug,
}: TWorkItemModalAdditionalPropertiesProps) {
  const { issuePropertyValues, setIssuePropertyValues } = useIssueModal();

  if (!projectId) return null;

  const handleChange = (propertyId: string, input: ICustomPropertyValueInput) => {
    setIssuePropertyValues((prev) => ({
      ...prev,
      [propertyId]: input.value ?? "",
    }));
  };

  return (
    <div className="px-4 pb-3">
      <CustomPropertiesSection
        workspaceSlug={workspaceSlug}
        projectId={projectId}
        values={issuePropertyValues as Record<string, string>}
        onChange={handleChange}
      />
    </div>
  );
});
