import { action, makeObservable, observable, runInAction } from "mobx";
import type { ICustomPropertyDefinition } from "@plane/types";
import { CustomPropertyService } from "@/services/issue/custom_property.service";

export interface ICustomPropertiesStore {
  definitionMap: Record<string, ICustomPropertyDefinition>;
  fetchedMap: Record<string, boolean>;
  getProjectDefinitions: (projectId: string | undefined | null) => ICustomPropertyDefinition[] | undefined;
  getActiveDefinitionsForProject: (projectId: string) => ICustomPropertyDefinition[];
  fetchProjectDefinitions: (workspaceSlug: string, projectId: string) => Promise<ICustomPropertyDefinition[]>;
  createDefinition: (
    workspaceSlug: string,
    projectId: string,
    data: Partial<ICustomPropertyDefinition>
  ) => Promise<ICustomPropertyDefinition>;
  updateDefinition: (
    workspaceSlug: string,
    projectId: string,
    propertyId: string,
    data: Partial<ICustomPropertyDefinition>
  ) => Promise<ICustomPropertyDefinition>;
  deleteDefinition: (workspaceSlug: string, projectId: string, propertyId: string) => Promise<void>;
}

export class CustomPropertiesStore implements ICustomPropertiesStore {
  definitionMap: Record<string, ICustomPropertyDefinition> = {};
  fetchedMap: Record<string, boolean> = {};
  service: CustomPropertyService;

  constructor() {
    makeObservable(this, {
      definitionMap: observable,
      fetchedMap: observable,
      fetchProjectDefinitions: action,
      createDefinition: action,
      updateDefinition: action,
      deleteDefinition: action,
    });
    this.service = new CustomPropertyService();
  }

  getProjectDefinitions(projectId: string | undefined | null): ICustomPropertyDefinition[] | undefined {
    if (!projectId) return;
    if (!this.fetchedMap[projectId]) return;
    return Object.values(this.definitionMap).filter((d) => d.project === projectId);
  }

  getActiveDefinitionsForProject(projectId: string): ICustomPropertyDefinition[] {
    const defs = this.getProjectDefinitions(projectId) ?? [];
    return defs.filter((d) => d.is_active).sort((a, b) => a.sort_order - b.sort_order);
  }

  async fetchProjectDefinitions(workspaceSlug: string, projectId: string): Promise<ICustomPropertyDefinition[]> {
    const definitions = await this.service.getProjectDefinitions(workspaceSlug, projectId);
    runInAction(() => {
      for (const def of definitions) {
        this.definitionMap[def.id] = def;
      }
      this.fetchedMap[projectId] = true;
    });
    return definitions;
  }

  async createDefinition(
    workspaceSlug: string,
    projectId: string,
    data: Partial<ICustomPropertyDefinition>
  ): Promise<ICustomPropertyDefinition> {
    const definition = await this.service.createDefinition(workspaceSlug, projectId, data);
    runInAction(() => {
      this.definitionMap[definition.id] = definition;
    });
    return definition;
  }

  async updateDefinition(
    workspaceSlug: string,
    projectId: string,
    propertyId: string,
    data: Partial<ICustomPropertyDefinition>
  ): Promise<ICustomPropertyDefinition> {
    const definition = await this.service.updateDefinition(workspaceSlug, projectId, propertyId, data);
    runInAction(() => {
      this.definitionMap[definition.id] = definition;
    });
    return definition;
  }

  async deleteDefinition(workspaceSlug: string, projectId: string, propertyId: string): Promise<void> {
    await this.service.deleteDefinition(workspaceSlug, projectId, propertyId);
    runInAction(() => {
      delete this.definitionMap[propertyId];
    });
  }
}
