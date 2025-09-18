import React from "react";
import { useUpdateTaskState, useDeleteTask } from "../api/tasks";
import { Task } from "../types";

interface TaskItemProps {
  task: Task;
}

const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const updateTask = useUpdateTaskState();
  const deleteTask = useDeleteTask();

  return (
    <li className="flex items-center gap-3 mb-2">
      <span>
        <strong>{task.title}</strong> - {task.state}
      </span>
      {task.state !== "DONE" && (
        <button
          onClick={() => updateTask.mutate({ id: task.id, state: "DONE" })}
          className="bg-green-500 text-white px-2 py-1 rounded"
        >
          Mark Done
        </button>
      )}
      <button
        onClick={() => deleteTask.mutate(task.id)}
        className="bg-red-500 text-white px-2 py-1 rounded"
      >
        Delete
      </button>
    </li>
  );
};

export default TaskItem;
