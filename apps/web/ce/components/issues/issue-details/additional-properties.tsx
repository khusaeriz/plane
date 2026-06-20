import React from "react";
import { observer } from "mobx-react";
import { CustomPropertiesDetailSection } from "@/components/custom-properties/custom-properties-detail-section";
import { useIssueDetail } from "@/hooks/store/use-issue-detail";
import { useCustomProperties } from "@/hooks/store/use-custom-properties";
import { useEffect } from "react";

export type TWorkItemAdditionalSidebarProperties = {
  workItemId: string;
  workItemTypeId: string | null;
  projectId: string;
  workspaceSlug: string;
  isEditable: boolean;
  isPeekView?: boolean;
};

export const WorkItemAdditionalSidebarProperties = observer(function WorkItemAdditionalSidebarProperties({
  workItemId,
  projectId,
  workspaceSlug,
}: TWorkItemAdditionalSidebarProperties) {
  const { issue: { getIssueById } } = useIssueDetail();
  const customPropertiesStore = useCustomProperties();

  useEffect(() => {
    customPropertiesStore.fetchProjectDefinitions(workspaceSlug, projectId);
  }, [workspaceSlug, projectId]); // eslint-disable-line react-hooks/exhaustive-deps

  const issue = getIssueById(workItemId);

  if (!issue) return <></>;

  return (
    <CustomPropertiesDetailSection
      workspaceSlug={workspaceSlug}
      projectId={projectId}
      customPropertyValues={issue.custom_property_values}
    />
  );
});
