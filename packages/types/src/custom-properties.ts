export enum ECustomPropertyType {
  TEXT = "TEXT",
  NUMBER = "NUMBER",
  DATE = "DATE",
  BOOLEAN = "BOOLEAN",
  DROPDOWN = "DROPDOWN",
  MULTI_SELECT = "MULTI_SELECT",
  URL = "URL",
  USER = "USER",
}

export type TCustomPropertyValue = string | number | boolean | string[] | null;

export type TCustomPropertyOption = {
  id?: string;
  name: string;
  color?: string;
};

export interface ICustomPropertyDefinition {
  id: string;
  workspace: string;
  project: string | null;
  name: string;
  description: string;
  property_type: ECustomPropertyType;
  options: TCustomPropertyOption[];
  default_value: string | null;
  required: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface IIssueCustomPropertyValue {
  id: string;
  issue: string;
  property: string;
  value: string | null;
  workspace: string;
  project: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface ICustomPropertyValueInput {
  property: string;
  value: string | null;
}

export type TCustomPropertyFilterKey = `custom_property_${string}`;
