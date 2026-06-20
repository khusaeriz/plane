import { useEffect, useState } from "react";
import { observer } from "mobx-react";
import { PlusIcon, TrashIcon, Pencil } from "lucide-react";
import { Button } from "@plane/propel/button";
import { Switch } from "@plane/propel/switch";
import { Spinner } from "@plane/ui";
import { TOAST_TYPE, setToast } from "@plane/propel/toast";
import { EmptyStateCompact } from "@plane/propel/empty-state";
import type { ICustomPropertyDefinition } from "@plane/types";
import { SettingsHeading } from "@/components/settings/heading";
import { useCustomProperties } from "@/hooks/store/use-custom-properties";
import { CustomPropertyFormModal } from "./definition-form";

type Props = {
  workspaceSlug: string;
  projectId: string;
  isAdmin: boolean;
};

const PROPERTY_TYPE_LABELS: Record<string, string> = {
  TEXT: "Text",
  NUMBER: "Number",
  DATE: "Date",
  BOOLEAN: "Boolean",
  DROPDOWN: "Dropdown",
  MULTI_SELECT: "Multi Select",
  URL: "URL",
  USER: "User",
};

export const CustomPropertiesSettings = observer(function CustomPropertiesSettings({ workspaceSlug, projectId, isAdmin }: Props) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDefinition, setEditingDefinition] = useState<ICustomPropertyDefinition | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const customPropertiesStore = useCustomProperties();
  const definitions = customPropertiesStore.getProjectDefinitions(projectId) ?? [];

  useEffect(() => {
    if (projectId) {
      setIsLoading(true);
      customPropertiesStore
        .fetchProjectDefinitions(workspaceSlug, projectId)
        .finally(() => setIsLoading(false));
    }
  }, [workspaceSlug, projectId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreate = () => {
    setEditingDefinition(null);
    setIsFormOpen(true);
  };

  const handleEdit = (def: ICustomPropertyDefinition) => {
    setEditingDefinition(def);
    setIsFormOpen(true);
  };

  const handleDelete = async (propertyId: string) => {
    try {
      await customPropertiesStore.deleteDefinition(workspaceSlug, projectId, propertyId);
      setToast({ type: TOAST_TYPE.SUCCESS, title: "Success", message: "Custom property deleted" });
    } catch {
      setToast({ type: TOAST_TYPE.ERROR, title: "Error", message: "Failed to delete custom property" });
    }
  };

  const handleToggleActive = async (def: ICustomPropertyDefinition) => {
    try {
      await customPropertiesStore.updateDefinition(workspaceSlug, projectId, def.id, {
        is_active: !def.is_active,
      });
    } catch {
      setToast({ type: TOAST_TYPE.ERROR, title: "Error", message: "Failed to update custom property" });
    }
  };

  const handleFormSubmit = async (data: Partial<ICustomPropertyDefinition>) => {
    try {
      if (editingDefinition) {
        await customPropertiesStore.updateDefinition(workspaceSlug, projectId, editingDefinition.id, data);
        setToast({ type: TOAST_TYPE.SUCCESS, title: "Success", message: "Custom property updated" });
      } else {
        await customPropertiesStore.createDefinition(workspaceSlug, projectId, data);
        setToast({ type: TOAST_TYPE.SUCCESS, title: "Success", message: "Custom property created" });
      }
      setIsFormOpen(false);
      setEditingDefinition(null);
    } catch {
      setToast({ type: TOAST_TYPE.ERROR, title: "Error", message: "Failed to save custom property" });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <SettingsHeading
        title="Custom Properties"
        description="Create and manage custom fields for work items in this project."
        control={
          isAdmin ? (
            <Button variant="primary" size="sm" onClick={handleCreate}>
              <PlusIcon className="size-4" />
              Add property
            </Button>
          ) : null
        }
      />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner className="size-6" />
        </div>
      ) : definitions.length === 0 ? (
        <EmptyStateCompact
          title="No custom properties"
          description="Create custom fields to capture additional data on work items."
          actions={
            isAdmin
              ? [{
                  label: "Add property",
                  onClick: handleCreate,
                }]
              : undefined
          }
        />
      ) : (
        <div className="flex flex-col divide-y divide-subtle rounded-lg border border-subtle">
          {definitions.map((def) => (
            <div key={def.id} className="flex items-center gap-4 px-4 py-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium truncate">{def.name}</span>
                  <span className="shrink-0 rounded bg-surface-2 px-1.5 py-0.5 text-xs text-secondary">
                    {PROPERTY_TYPE_LABELS[def.property_type] ?? def.property_type}
                  </span>
                  {def.required && (
                    <span className="shrink-0 rounded bg-red-50 px-1.5 py-0.5 text-xs text-red-600">Required</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  value={def.is_active}
                  onChange={() => handleToggleActive(def)}
                  size="sm"
                  disabled={!isAdmin}
                />
                {isAdmin && (
                  <>
                    <button type="button" className="p-1 text-secondary hover:text-primary" onClick={() => handleEdit(def)}>
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      className="p-1 text-secondary hover:text-red-500"
                      onClick={() => handleDelete(def.id)}
                    >
                      <TrashIcon className="size-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {isFormOpen && (
        <CustomPropertyFormModal
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingDefinition(null);
          }}
          onSubmit={handleFormSubmit}
          initialData={editingDefinition}
        />
      )}
    </div>
  );
});
