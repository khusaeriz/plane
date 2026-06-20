import { useState } from "react";
import { observer } from "mobx-react";
import { Button } from "@plane/propel/button";
import { Input } from "@plane/propel/input";
import { ModalCore } from "@plane/ui";
import { EModalPosition, EModalWidth } from "@plane/ui";
import { ECustomPropertyType, type ICustomPropertyDefinition } from "@plane/types";
import { PlusIcon, XIcon } from "lucide-react";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<ICustomPropertyDefinition>) => Promise<void>;
  initialData: ICustomPropertyDefinition | null;
};

const PROPERTY_TYPE_OPTIONS = Object.values(ECustomPropertyType).map((type) => ({
  value: type,
  label: type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
}));

export const CustomPropertyFormModal = observer(function CustomPropertyFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: Props) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [propertyType, setPropertyType] = useState<string>(initialData?.property_type ?? ECustomPropertyType.TEXT);
  const [required, setRequired] = useState(initialData?.required ?? false);
  const [options, setOptions] = useState<{ name: string }[]>(initialData?.options ?? []);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = !!initialData;

  const handleAddOption = () => {
    setOptions([...options, { name: "" }]);
  };

  const handleOptionChange = (index: number, value: string) => {
    const updated = [...options];
    updated[index] = { name: value };
    setOptions(updated);
  };

  const handleRemoveOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        property_type: propertyType as ECustomPropertyType,
        required,
        options: ["DROPDOWN", "MULTI_SELECT"].includes(propertyType)
          ? options.filter((o) => o.name.trim())
          : [],
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const needsOptions = propertyType === "DROPDOWN" || propertyType === "MULTI_SELECT";

  return (
    <ModalCore isOpen={isOpen} handleClose={onClose} position={EModalPosition.TOP} width={EModalWidth.LG}>
      <div className="flex min-h-0 flex-col">
        <div className="flex items-center justify-between border-b border-subtle px-5 py-4">
          <h3 className="text-lg font-medium">{isEditing ? "Edit property" : "New custom property"}</h3>
          <button type="button" className="text-secondary hover:text-primary" onClick={onClose}>
            <XIcon className="size-5" />
          </button>
        </div>
        <div className="flex flex-col gap-4 px-5 py-4 overflow-y-auto">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Customer Tier" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Description (optional)</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Help text for this field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Type</label>
            <select
              className="w-full rounded-md border border-subtle bg-surface-1 px-3 py-2 text-sm"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
            >
              {PROPERTY_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="cp-required"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
              className="size-4 rounded"
            />
            <label htmlFor="cp-required" className="text-sm">
              Required
            </label>
          </div>
          {needsOptions && (
            <div>
              <label className="mb-2 block text-sm font-medium">Options</label>
              <div className="flex flex-col gap-2">
                {options.map((opt, i) => (
                  <div key={opt.name || `opt-${i}`} className="flex items-center gap-2">
                    <Input
                      value={opt.name}
                      onChange={(e) => handleOptionChange(i, e.target.value)}
                      placeholder={`Option ${i + 1}`}
                    />
                    <button
                      type="button"
                      className="p-1.5 text-secondary hover:text-red-500 shrink-0"
                      onClick={() => handleRemoveOption(i)}
                    >
                      <XIcon className="size-4" />
                    </button>
                  </div>
                ))}
                <Button variant="secondary" size="sm" onClick={handleAddOption}>
                  <PlusIcon className="size-3.5" />
                  Add option
                </Button>
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-subtle px-5 py-4">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit} disabled={isSubmitting || !name.trim()}>
            {isSubmitting ? "Saving..." : isEditing ? "Update" : "Create"}
          </Button>
        </div>
      </div>
    </ModalCore>
  );
});
