import React from "react";
import { useTasks } from "../api/tasks";
import TaskItem from "./TaskItem";

const TaskList: React.FC = () => {
  const { data: tasks, isLoading, isError } = useTasks();

  if (isLoading) return <p>Loading tasks...</p>;
  if (isError) return <p>Failed to load tasks</p>;

  return (
    <ul>
      {tasks?.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
};

export default TaskList;
