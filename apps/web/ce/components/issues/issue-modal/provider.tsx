import React, { useState } from "react";
import { observer } from "mobx-react";
import type { ISearchIssueResponse, TIssue } from "@plane/types";
import { IssueModalContext } from "@/components/issues/issue-modal/context";
import { useUser } from "@/hooks/store/user/user-user";
import { useCustomProperties } from "@/hooks/store/use-custom-properties";
import type {
  TActiveAdditionalPropertiesProps,
  TCreateUpdatePropertyValuesProps,
  TPropertyValuesValidationProps,
} from "@/components/issues/issue-modal/context";

export type TIssueModalProviderProps = {
  templateId?: string;
  dataForPreload?: Partial<TIssue>;
  allowedProjectIds?: string[];
  children: React.ReactNode;
};

export const IssueModalProvider = observer(function IssueModalProvider(props: TIssueModalProviderProps) {
  const { children, allowedProjectIds } = props;
  const [selectedParentIssue, setSelectedParentIssue] = useState<ISearchIssueResponse | null>(null);
  const [issuePropertyValues, setIssuePropertyValues] = useState<Record<string, string>>({});
  const [issuePropertyValueErrors, setIssuePropertyValueErrors] = useState<Record<string, string>>({});
  const { projectsWithCreatePermissions } = useUser();
  const customPropertiesStore = useCustomProperties();
  const projectIdsWithCreatePermissions = Object.keys(projectsWithCreatePermissions ?? {});

  const getActiveAdditionalPropertiesLength = (params: TActiveAdditionalPropertiesProps) => {
    if (!params.projectId) return 0;
    const defs = customPropertiesStore.getActiveDefinitionsForProject(params.projectId);
    return defs.length;
  };

  const handlePropertyValuesValidation = (params: TPropertyValuesValidationProps) => {
    if (!params.projectId) return true;
    const defs = customPropertiesStore.getActiveDefinitionsForProject(params.projectId);
    for (const def of defs) {
      if (def.required && !issuePropertyValues[def.id]) {
        setIssuePropertyValueErrors((prev) => ({
          ...prev,
          [def.id]: `${def.name} is required`,
        }));
        return false;
      }
    }
    setIssuePropertyValueErrors({});
    return true;
  };

  const handleCreateUpdatePropertyValues = async (_props: TCreateUpdatePropertyValuesProps) => {
    // Custom property values are included in the main issue payload,
    // so no separate API call is needed here.
  };

  return (
    <IssueModalContext.Provider
      value={{
        allowedProjectIds: allowedProjectIds ?? projectIdsWithCreatePermissions,
        workItemTemplateId: null,
        setWorkItemTemplateId: () => {},
        isApplyingTemplate: false,
        setIsApplyingTemplate: () => {},
        selectedParentIssue,
        setSelectedParentIssue,
        issuePropertyValues,
        setIssuePropertyValues,
        issuePropertyValueErrors,
        setIssuePropertyValueErrors,
        getIssueTypeIdOnProjectChange: () => null,
        getActiveAdditionalPropertiesLength,
        handlePropertyValuesValidation,
        handleCreateUpdatePropertyValues,
        handleProjectEntitiesFetch: () => Promise.resolve(),
        handleTemplateChange: () => Promise.resolve(),
        handleConvert: () => Promise.resolve(),
        handleCreateSubWorkItem: () => Promise.resolve(),
      }}
    >
      {children}
    </IssueModalContext.Provider>
  );
});
