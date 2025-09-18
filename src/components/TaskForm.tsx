import React, { useState } from "react";
import { useCreateTask } from "../api/tasks";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

const TaskForm: React.FC = () => {
  const [title, setTitle] = useState("");
  const createTask = useCreateTask();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createTask.mutate({ title });
    setTitle("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mb-6">
      <div className="space-y-2">
        <Label htmlFor="task-title" className="text-sm font-medium">
          New Task
        </Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title..."
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={!title.trim() || createTask.isPending}
            className="px-6 w-full sm:w-auto"
          >
            {createTask.isPending ? "Adding..." : "Add Task"}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default TaskForm;
