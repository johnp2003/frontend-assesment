import React from "react";
import { useTasks } from "../api/tasks";
import TaskItem from "./TaskItem";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { useCreateTask } from "../api/tasks";
import type { TaskState } from "../types";
import { AlertCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";

const TaskList: React.FC = () => {
  const { data: tasks, isLoading, isError } = useTasks();
  const createMutation = useCreateTask();
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [dueDate, setDueDate] = React.useState<string>("");
  const [tab, setTab] = React.useState<TaskState | "ALL">("BACKLOG");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(
      {
        title,
        description: description || undefined,
        due_date: dueDate || undefined,
        state: "BACKLOG",
      },
      {
        onSuccess: () => {
          setOpen(false);
          setTitle("");
          setDescription("");
          setDueDate("");
        },
      }
    );
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            <p className="text-muted-foreground">Loading your tasks...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="w-full border-destructive/50">
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-4">
            <AlertCircle className="w-8 h-8 text-destructive" />
            <div className="text-center">
              <p className="font-medium text-destructive">Failed to load tasks</p>
              <p className="text-sm text-muted-foreground">Please try again later</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!tasks || tasks.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-4">
            <CheckCircle2 className="w-8 h-8 text-muted-foreground" />
            <div className="text-center">
              <p className="font-medium">No tasks yet</p>
              <p className="text-sm text-muted-foreground">Create your first task above</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const completedTasks = tasks.filter(task => task.state === "DONE").length;
  const inProgressTasks = tasks.filter(task => task.state === "IN_PROGRESS").length;
  const todoTasks = tasks.filter(task => task.state === "TODO").length;
  const backlogTasks = tasks.filter(task => task.state === "BACKLOG").length;
  const blockedTasks = tasks.filter(task => task.state === "BLOCKED").length;

  const filteredTasks = tab === "ALL" ? tasks : tasks.filter((t) => t.state === tab);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Your Tasks
            </CardTitle>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2 w-full">
            <div className="flex flex-wrap gap-2">
              <Button variant={tab === "BACKLOG" ? "secondary" : "outline"} size="sm" onClick={() => setTab("BACKLOG")}>
                <Clock className="w-3 h-3 mr-1" /> {backlogTasks} Backlog
              </Button>
              <Button variant={tab === "TODO" ? "secondary" : "outline"} size="sm" onClick={() => setTab("TODO")}>
                <Clock className="w-3 h-3 mr-1" /> {todoTasks} Todo
              </Button>
              <Button variant={tab === "IN_PROGRESS" ? "secondary" : "outline"} size="sm" onClick={() => setTab("IN_PROGRESS")}>
                <Loader2 className="w-3 h-3 mr-1" /> {inProgressTasks} In Progress
              </Button>
              <Button variant={tab === "BLOCKED" ? "secondary" : "outline"} size="sm" onClick={() => setTab("BLOCKED")}>
                <AlertCircle className="w-3 h-3 mr-1" /> {blockedTasks} Blocked
              </Button>
              <Button variant={tab === "DONE" ? "secondary" : "outline"} size="sm" onClick={() => setTab("DONE")}>
                <CheckCircle2 className="w-3 h-3 mr-1" /> {completedTasks} Done
              </Button>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="sm:ml-auto w-full sm:w-auto">Add Task</Button>
              </DialogTrigger>
              <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Task</DialogTitle>
                    <DialogDescription>Fill in details to add a new task.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title</Label>
                      <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="due">Due date</Label>
                      <Input id="due" type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                      <Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? "Saving..." : "Create"}</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="space-y-3">
        {filteredTasks.map((task) => (
          <TaskItem key={task.id} task={task} />
        ))}
      </div>
    </div>
  );
};

export default TaskList;
