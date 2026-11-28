"use client";

import { useOptimistic, useState, useTransition } from "react";
import { deleteTask, toggleTask } from "@/app/actions";
import { TaskForm } from "./TaskForm";
import {
  PRIORITY_LABEL,
  type Category,
  type Priority,
  type Task,
} from "@/lib/types";

const PRIORITY_STYLE: Record<Priority, string> = {
  high: "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-800",
  low: "bg-slate-100 text-slate-600",
};

function formatDate(d: string) {
  return d.replaceAll("-", "/");
}

type Props = {
  task: Task;
  categories: Category[];
  today: string; // YYYY-MM-DD（日本時間）
};

export function TaskItem({ task, categories, today }: Props) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  // 完了チェックは、サーバーの応答を待たずに先に画面へ反映する
  const [completed, setOptimisticCompleted] = useOptimistic(task.is_completed);

  const category = categories.find((c) => c.id === task.category_id);
  const overdue = !completed && task.due_date !== null && task.due_date < today;

  function onToggle(next: boolean) {
    startTransition(async () => {
      setOptimisticCompleted(next);
      const res = await toggleTask(task.id, next);
      setError(res.error);
    });
  }

  function onDelete() {
    if (!confirm(`「${task.title}」を削除しますか？`)) return;
    startTransition(async () => {
      const res = await deleteTask(task.id);
      setError(res.error);
    });
  }

  if (editing) {
    return (
      <li className="rounded-lg border border-blue-200 bg-white p-4">
        <TaskForm
          categories={categories}
          task={task}
          onDone={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li
      className={`rounded-lg border bg-white p-3 ${
        overdue ? "border-red-300" : "border-slate-200"
      } ${pending ? "opacity-60" : ""}`}
    >
      <div className="flex items-start gap-3 md:items-center">
        <label className="tap flex shrink-0 cursor-pointer items-center justify-center px-1">
          <input
            type="checkbox"
            checked={completed}
            onChange={(e) => onToggle(e.target.checked)}
            className="h-5 w-5 cursor-pointer accent-blue-600"
            aria-label={completed ? "未完了に戻す" : "完了にする"}
          />
        </label>

        <div className="min-w-0 flex-1 md:grid md:grid-cols-[1fr_11rem_4.5rem_8rem] md:items-center md:gap-3">
          <div className="min-w-0">
            <p
              className={`break-words font-medium ${
                completed ? "text-slate-400 line-through" : ""
              }`}
            >
              {task.title}
            </p>
            {task.memo && (
              <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-slate-500">
                {task.memo}
              </p>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm md:contents">
            <span
              className={`whitespace-nowrap ${
                overdue ? "font-bold text-red-600" : "text-slate-600"
              }`}
            >
              {task.due_date ? (
                <>
                  <span className="md:hidden">期限 </span>
                  {formatDate(task.due_date)}
                  {overdue && <span className="ml-1 text-xs">期限切れ</span>}
                </>
              ) : (
                <span className="text-slate-400 max-md:hidden">—</span>
              )}
            </span>
            <span
              className={`w-fit rounded px-2 py-0.5 text-xs font-medium ${
                PRIORITY_STYLE[task.priority]
              }`}
            >
              <span className="md:hidden">優先度 </span>
              {PRIORITY_LABEL[task.priority]}
            </span>
            <span className="truncate text-slate-600">
              {category ? category.name : <span className="text-slate-400">未分類</span>}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="tap rounded-md border border-slate-300 px-3 text-sm hover:bg-slate-50"
          >
            編集
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={pending}
            className="tap rounded-md border border-red-200 px-3 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            削除
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </li>
  );
}
