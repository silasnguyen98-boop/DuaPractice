import categories from '../server/resource-categories.json'
export const resourceCategories = categories
export type ResourceCategory = keyof typeof categories
export type ResourceDraft = {title: string; description: string; category: ResourceCategory; source: string; viewUrl: string; downloadUrl: string; visible: boolean; sortOrder: number}
export type Resource = ResourceDraft & {id: string; createdAt: number; updatedAt: number}
export type ResourceList = {resources: Resource[]; total: number; page: number; pageSize: number}
