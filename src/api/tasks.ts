import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
// import { api } from './axios'
import type { Task, TaskState } from '../types'

const BASE_URL = "https://assessment.rooftop.my";

const fetchApi = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`HTTP err: ${response.status}`);
  }

  return response;
};

// API Functions
export const fetchTasks = async (): Promise<Task[]> => {
  const response = await fetchApi(`${BASE_URL}/tasks`);
  return response.json();
};

export const createTask = async (
  task: { title: string; description?: string; due_date?: string; state?: TaskState }
): Promise<Task> => {
  const response = await fetchApi(`${BASE_URL}/tasks`, {
    method: 'POST',
    body: JSON.stringify(task),
  });
  return response.json();
};

export const updateTaskState = async (
  id: number,
  state: TaskState
): Promise<Task> => {
  const response = await fetchApi(`${BASE_URL}/tasks/${id}/state/${state}`, {
    method: 'POST',
  });
  return response.json();
};

// Dependencies 
export const addBlocker = async (taskId: number, blockerId: number): Promise<void> => {
  await fetchApi(`${BASE_URL}/dependencies/${taskId}/blockers/${blockerId}`, {
    method: 'POST',
  });
};

export const removeBlocker = async (taskId: number, blockerId: number): Promise<void> => {
  await fetchApi(`${BASE_URL}/dependencies/${taskId}/blockers/${blockerId}`, {
    method: 'DELETE',
  });
};

export const deleteTask = async (id: number): Promise<void> => {
  await fetchApi(`${BASE_URL}/tasks/${id}`, {
    method: 'DELETE',
  });
};

// hooks
export const useTasks = () =>
  useQuery<Task[], Error>({
    queryKey: ["tasks"],
    queryFn: fetchTasks,
  });

export const useCreateTask = () => {
  const qc = useQueryClient();
  return useMutation<Task, Error, { title: string; description?: string; due_date?: string; state?: TaskState }>({
    mutationFn: createTask,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
};

export const useUpdateTaskState = () => {
  const qc = useQueryClient();
  return useMutation<Task, Error, { id: number; state: TaskState }, { prev?: Task[] }>({
    mutationFn: ({ id, state }) => updateTaskState(id, state),
    onMutate: async ({ id, state }) => {
      await qc.cancelQueries({ queryKey: ["tasks"] });
      const prev = qc.getQueryData<Task[]>(["tasks"]);
      qc.setQueryData<Task[]>(["tasks"], (old) =>
        old ? old.map((t) => (t.id === id ? { ...t, state } : t)) : old
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(["tasks"], ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
};

export const useDeleteTask = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: deleteTask,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
};

// Dependency hooks
export const useAddBlocker = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, { taskId: number; blockerId: number }>({
    mutationFn: ({ taskId, blockerId }) => addBlocker(taskId, blockerId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
};

export const useRemoveBlocker = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, { taskId: number; blockerId: number }>({
    mutationFn: ({ taskId, blockerId }) => removeBlocker(taskId, blockerId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
};
