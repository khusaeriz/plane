import { API_BASE_URL } from "@plane/constants";
import type { ICustomPropertyDefinition } from "@plane/types";
import { APIService } from "@/services/api.service";

export type TCustomPropertySortOrder = {
  id: string;
  sort_order: number;
};

export class CustomPropertyService extends APIService {
  constructor() {
    super(API_BASE_URL);
  }

  async getProjectDefinitions(
    workspaceSlug: string,
    projectId: string
  ): Promise<ICustomPropertyDefinition[]> {
    return this.get(`/api/workspaces/${workspaceSlug}/projects/${projectId}/custom-properties/`)
      .then((response) => response?.data)
      .catch((error) => {
        throw error?.response?.data;
      });
  }

  async createDefinition(
    workspaceSlug: string,
    projectId: string,
    data: Partial<ICustomPropertyDefinition>
  ): Promise<ICustomPropertyDefinition> {
    return this.post(`/api/workspaces/${workspaceSlug}/projects/${projectId}/custom-properties/`, data)
      .then((response) => response?.data)
      .catch((error) => {
        throw error?.response?.data;
      });
  }

  async updateDefinition(
    workspaceSlug: string,
    projectId: string,
    propertyId: string,
    data: Partial<ICustomPropertyDefinition>
  ): Promise<ICustomPropertyDefinition> {
    return this.patch(
      `/api/workspaces/${workspaceSlug}/projects/${projectId}/custom-properties/${propertyId}/`,
      data
    )
      .then((response) => response?.data)
      .catch((error) => {
        throw error?.response?.data;
      });
  }

  async deleteDefinition(
    workspaceSlug: string,
    projectId: string,
    propertyId: string
  ): Promise<void> {
    return this.delete(
      `/api/workspaces/${workspaceSlug}/projects/${projectId}/custom-properties/${propertyId}/`
    )
      .then((response) => response?.data)
      .catch((error) => {
        throw error?.response?.data;
      });
  }

  async bulkReorder(
    workspaceSlug: string,
    projectId: string,
    sortOrders: TCustomPropertySortOrder[]
  ): Promise<void> {
    return this.patch(
      `/api/workspaces/${workspaceSlug}/projects/${projectId}/custom-properties/bulk-reorder/`,
      { sort_orders: sortOrders }
    )
      .then((response) => response?.data)
      .catch((error) => {
        throw error?.response?.data;
      });
  }
}
