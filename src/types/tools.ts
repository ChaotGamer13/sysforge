import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';

export type ToolCategoryId = 'networking' | 'sysadmin' | 'coding' | 'desktop';

export interface ToolCategory {
  id: ToolCategoryId;
  name: string;
  shortName: string;
  description: string;
  icon: LucideIcon;
}

export interface ToolDefinition {
  id: string;
  name: string;
  shortDescription: string;
  category: ToolCategoryId;
  icon: LucideIcon;
  keywords: string[];
  component: ComponentType;
}
