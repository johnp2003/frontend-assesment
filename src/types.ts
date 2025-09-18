export type TaskState = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE'

export interface Task {
  id: number
  title: string
  description: string
  due_date: string          
  state: TaskState
  completed_at: string | null
  created_at: string
  updated_at: string
  blockers: number[]       
  dependents: number[]   
}
