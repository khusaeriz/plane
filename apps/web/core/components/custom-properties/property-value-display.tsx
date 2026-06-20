import { observer } from "mobx-react";
import type { ICustomPropertyDefinition } from "@plane/types";
import { useMember } from "@/hooks/store/use-member";

type Props = {
  definition: ICustomPropertyDefinition;
  value: string | null;
};

const UserDisplay = observer(function UserDisplay({ userId }: { userId: string }) {
  const { getUserDetails } = useMember();
  const member = getUserDetails(userId);
  return <span className="text-sm">{member?.display_name ?? userId}</span>;
});

export const PropertyValueDisplay = function PropertyValueDisplay({ definition, value }: Props) {
  if (value === null || value === undefined || value === "") return <span className="text-sm text-tertiary">--</span>;

  switch (definition.property_type) {
    case "TEXT":
      return <span className="text-sm">{value}</span>;

    case "NUMBER":
      return <span className="text-sm">{value}</span>;

    case "DATE":
      return <span className="text-sm">{value}</span>;

    case "BOOLEAN":
      return <span className="text-sm">{value === "true" ? "Yes" : "No"}</span>;

    case "DROPDOWN":
      return <span className="text-sm">{value}</span>;

    case "MULTI_SELECT": {
      const values = value.split(",").filter(Boolean);
      if (values.length === 0) return <span className="text-sm text-tertiary">--</span>;
      return (
        <div className="flex flex-wrap gap-1">
          {values.map((v) => (
            <span key={v} className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-secondary">
              {v}
            </span>
          ))}
        </div>
      );
    }

    case "URL":
      return (
        <a href={value} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline truncate">
          {value}
        </a>
      );

    case "USER":
      return <UserDisplay userId={value} />;

    default:
      return <span className="text-sm">{value}</span>;
  }
};
