"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createTask, updateTask } from "@/app/actions";
import { MEMO_MAX, TITLE_MAX } from "@/lib/validation";
import {
  PRIORITIES,
  PRIORITY_LABEL,
  type Category,
  type Task,
  type TaskFormValues,
} from "@/lib/types";

type Props = {
  categories: Category[];
  task?: Task; // あれば編集、なければ新規作成
  onDone: () => void;
  onCancel: () => void;
};

function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

export function TaskForm({ categories, task, onDone, onCancel }: Props) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const values: TaskFormValues = {
      title: str(fd, "title"),
      memo: str(fd, "memo"),
      due_date: str(fd, "due_date"),
      priority: str(fd, "priority"),
      category_id: str(fd, "category_id"),
    };
    startTransition(async () => {
      const res = task
        ? await updateTask(task.id, values)
        : await createTask(values);
      if (res.error) {
        setError(res.error); // 入力内容は消さない
        return;
      }
      onDone();
    });
  }

  const field = "tap w-full rounded-md border border-slate-300 bg-white px-3";

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium">
          タイトル <span className="text-red-600">*</span>
        </label>
        <input
          id="title"
          name="title"
          maxLength={TITLE_MAX}
          defaultValue={task?.title}
          placeholder="やること"
          autoFocus
          className={field}
        />
      </div>

      <div>
        <label htmlFor="memo" className="mb-1 block text-sm font-medium">
          メモ
        </label>
        <textarea
          id="memo"
          name="memo"
          maxLength={MEMO_MAX}
          rows={2}
          defaultValue={task?.memo ?? ""}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="due_date" className="mb-1 block text-sm font-medium">
            期限日
          </label>
          <input
            id="due_date"
            type="date"
            name="due_date"
            defaultValue={task?.due_date ?? ""}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="priority" className="mb-1 block text-sm font-medium">
            優先度
          </label>
          <select
            id="priority"
            name="priority"
            defaultValue={task?.priority ?? "medium"}
            className={field}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="category_id" className="mb-1 block text-sm font-medium">
            カテゴリ
          </label>
          <select
            id="category_id"
            name="category_id"
            defaultValue={task?.category_id ?? ""}
            className={field}
          >
            <option value="">未分類</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="tap rounded-md border border-slate-300 px-4 text-sm disabled:opacity-50"
        >
          キャンセル
        </button>
        <button
          type="submit"
          disabled={pending}
          className="tap rounded-md bg-blue-600 px-5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? "保存中…" : task ? "保存" : "追加"}
        </button>
      </div>
    </form>
  );
}
