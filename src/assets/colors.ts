export const colors = {
  status: {
    pending: '#ef4444',
    inProgress: '#f59e0b',
    completed: '#10b981'
  },
  priority: {
    high: '#dc2626',
    medium: '#ea580c',
    low: '#16a34a'
  },
  neutral: {
    dark: '#1f2937',
    light: '#f9fafb',
    border: '#e5e7eb',
    text: '#374151',
    textSecondary: '#9ca3af'
  }
} as const

export type StatusColor = keyof typeof colors.status
export type PriorityColor = keyof typeof colors.priority
export type NeutralColor = keyof typeof colors.neutral
