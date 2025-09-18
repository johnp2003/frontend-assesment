import React from "react";
import { useUpdateTaskState, useDeleteTask, useAddBlocker, useTasks, useRemoveBlocker } from "../api/tasks";
import { Task } from "../types";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { CheckCircle2, Circle, Trash2, Clock, AlertTriangle, Link } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";

interface TaskItemProps {
  task: Task;
}

const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const updateTask = useUpdateTaskState();
  const deleteTask = useDeleteTask();
  const addBlocker = useAddBlocker();
  const removeBlocker = useRemoveBlocker();
  const { data: allTasks } = useTasks();
  const [selectedBlockerId, setSelectedBlockerId] = React.useState<number | "">("");
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const formatDate = (iso: string | null): string => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  };

  const getStatusBadgeVariant = (state: string) => {
    switch (state) {
      case "DONE":
        return "default";
      case "IN_PROGRESS":
        return "secondary";
      case "TODO":
        return "outline";
      case "BACKLOG":
        return "outline";
      case "BLOCKED":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getStatusIcon = (state: string) => {
    switch (state) {
      case "DONE":
        return <CheckCircle2 className="w-4 h-4" />;
      case "IN_PROGRESS":
        return <Clock className="w-4 h-4" />;
      case "TODO":
        return <Circle className="w-4 h-4" />;
      case "BACKLOG":
        return <Circle className="w-4 h-4" />;
      case "BLOCKED":
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Circle className="w-4 h-4" />;
    }
  };

  const blockersCount = task.blockers.length;
  const dependentsCount = task.dependents.length;

  const getNextState = (state: Task["state"]) => {
    switch (state) {
      case "BACKLOG":
        return "TODO" as const;
      case "TODO":
        return "IN_PROGRESS" as const;
      case "IN_PROGRESS":
        return "DONE" as const;
      case "BLOCKED":
        // Only allow unblocking when there are no blockers
        return blockersCount === 0 ? ("IN_PROGRESS" as const) : undefined;
      default:
        return undefined;
    }
  };

  const nextState = getNextState(task.state);

  const getCardToneClasses = (state: Task["state"]) => {
    switch (state) {
      case "BACKLOG":
        return "border-gray-200 bg-gray-50";
      case "TODO":
        return "border-blue-200 bg-blue-50";
      case "IN_PROGRESS":
        return "border-amber-200 bg-amber-50";
      case "BLOCKED":
        return "border-red-200 bg-red-50";
      case "DONE":
        return "border-green-200 bg-green-50";
      default:
        return "";
    }
  };

  return (
    <Card className={`w-full mb-4 border ${getCardToneClasses(task.state)}`}>
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              {getStatusIcon(task.state)}
              <h3 className="font-semibold text-lg truncate">{task.title}</h3>
              <Badge variant={getStatusBadgeVariant(task.state)} className="text-xs">
                {task.state.replace("_", " ")}
              </Badge>
            </div>
            {task.description && (
              <p className="text-sm text-muted-foreground mt-1 break-words">{task.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 sm:self-start">
            {nextState && (
              <Button
                onClick={() => updateTask.mutate({ id: task.id, state: nextState })}
                size="sm"
                variant="default"
                disabled={
                  updateTask.isPending ||
                  // Gate advancing to IN_PROGRESS/DONE when blockers exist
                  ((task.state === "TODO" || task.state === "IN_PROGRESS") && blockersCount > 0)
                }
                title={
                  (task.state === "TODO" || task.state === "IN_PROGRESS") && blockersCount > 0
                    ? "Remove blockers to proceed"
                    : undefined
                }
              >
                Move to {nextState.replace("_", " ")}
              </Button>
            )}

            {task.state === "DONE" && (
              <Button
                onClick={() => updateTask.mutate({ id: task.id, state: "TODO" })}
                size="sm"
                variant="secondary"
                disabled={updateTask.isPending}
                title="Reopen this task to TODO"
              >
                Reopen
              </Button>
            )}
            <Button
              onClick={() => setConfirmOpen(true)}
              size="sm"
              variant="destructive"
              disabled={deleteTask.isPending}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {(task.due_date || blockersCount > 0 || dependentsCount > 0) && (
        <>
          <Separator />
          <CardContent className="pt-4">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              {task.due_date && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>Due: {formatDate(task.due_date)}</span>
                </div>
              )}
              {blockersCount > 0 && (
                <div className="flex items-center gap-2 text-orange-600">
                  <div className="flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{blockersCount} blocker{blockersCount > 1 ? "s" : ""}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {task.blockers.map((id) => {
                      const title = allTasks?.find(t => t.id === id)?.title ?? `#${id}`;
                      return (
                        <span key={id} className="inline-flex items-center gap-2 rounded-md border border-orange-300/70 bg-orange-50 px-2 py-1 text-xs text-orange-800 break-words">
                          {title}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-1 text-orange-800 hover:text-orange-900"
                            onClick={() => removeBlocker.mutate({ taskId: task.id, blockerId: id })}
                            disabled={removeBlocker.isPending}
                            aria-label={`Remove blocker ${title}`}
                          >
                            ×
                          </Button>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
              {dependentsCount > 0 && (
                <div className="flex items-center gap-1 text-blue-600">
                  <Link className="w-4 h-4" />
                  <span>{dependentsCount} dependent{dependentsCount > 1 ? "s" : ""}</span>
                </div>
              )}
            </div>
          </CardContent>
        </>
      )}

      <Separator />
      <CardContent className="pt-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <label className="text-sm text-muted-foreground">Add dependency</label>
          <select
            className="border rounded-md px-2 py-1 text-sm w-full sm:w-auto"
            value={selectedBlockerId}
            onChange={(e) => setSelectedBlockerId(e.target.value ? Number(e.target.value) : "")}
          >
            <option value="">Select task...</option>
            {allTasks?.filter(t => t.id !== task.id && !task.blockers.includes(t.id)).map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <Button
            size="sm"
            variant="outline"
            disabled={selectedBlockerId === "" || addBlocker.isPending}
            onClick={() => {
              if (selectedBlockerId === "") return;
              addBlocker.mutate(
                { taskId: task.id, blockerId: Number(selectedBlockerId) },
                { onSuccess: () => setSelectedBlockerId("") }
              );
            }}
          >
            Add
          </Button>
        </div>
      </CardContent>
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete task?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete "{task.title}" and its relationships.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                deleteTask.mutate(task.id, { onSuccess: () => setConfirmOpen(false) });
              }}
              disabled={deleteTask.isPending}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default TaskItem;
