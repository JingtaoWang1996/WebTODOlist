// 任务类型
export type TaskType = 'once' | 'cycle';

// 优先级颜色
export type Priority = 'red' | 'yellow' | 'blue' | 'green';

// 周期频率
export type CycleFrequency = 'daily' | 'weekly' | 'monthly';

// 周期规则
export interface CycleRule {
  frequency: CycleFrequency;
  dayOfWeek?: number;   // 0=周日, 1=周一...6=周六
  dayOfMonth?: number;  // 1-31
  endDate?: string;     // ISO 8601
}

// TODO 任务
export interface Todo {
  id: string;
  title: string;
  description: string;
  type: TaskType;
  priority: Priority;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  order: number;
  cycleRule?: CycleRule;
}

// 应用设置
export interface Settings {
  windowWidth: number;
  autoHideDelay: number;
  hidePosition: 'right' | 'top';
}

// 应用数据
export interface AppData {
  version: string;
  lastModified: string;
  settings: Settings;
  todos: Todo[];
}

// 优先级配置
export const PRIORITY_CONFIG: Record<Priority, { color: string; label: string }> = {
  red: { color: '#F56C6C', label: '紧急且重要' },
  yellow: { color: '#E6A23C', label: '紧急不重要' },
  blue: { color: '#409EFF', label: '不紧急重要' },
  green: { color: '#67C23A', label: '不紧急不重要' },
};

// 任务类型配置
export const TYPE_CONFIG: Record<TaskType, { label: string; color: string }> = {
  once: { label: '一次性', color: '#909399' },
  cycle: { label: '周期性', color: '#409EFF' },
};
