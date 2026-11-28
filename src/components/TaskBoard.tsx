"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Filters } from "./Filters";
import { TaskForm } from "./TaskForm";
import { TaskItem } from "./TaskItem";
import {
  CATEGORY_ALL,
  CATEGORY_NONE,
  PRIORITY_RANK,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  type Category,
  type SortKey,
  type StatusKey,
  type Task,
} from "@/lib/types";

function todayInTokyo(): string {
  // sv-SE ロケールは YYYY-MM-DD 形式で出力される
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
}

function sortTasks(tasks: Task[], sort: SortKey): Task[] {
  return [...tasks].sort((a, b) => {
    if (sort === "due" && a.due_date !== b.due_date) {
      // 期限なしは最後
      if (a.due_date === null) return 1;
      if (b.due_date === null) return -1;
      return a.due_date.localeCompare(b.due_date);
    }
    if (sort === "priority") {
      const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (diff !== 0) return diff;
    }
    // 同順位は作成日の新しい順
    return b.created_at.localeCompare(a.created_at);
  });
}

export function TaskBoard({
  tasks,
  categories,
}: {
  tasks: Task[];
  categories: Category[];
}) {
  const params = useSearchParams();
  const [creating, setCreating] = useState(false);

  const statusRaw = params.get("status") ?? "";
  const sortRaw = params.get("sort") ?? "";
  const categoryRaw = params.get("category") ?? CATEGORY_ALL;

  const status: StatusKey =
    statusRaw in STATUS_OPTIONS ? (statusRaw as StatusKey) : "all";
  const sort: SortKey = sortRaw in SORT_OPTIONS ? (sortRaw as SortKey) : "due";
  const category =
    categoryRaw === CATEGORY_NONE || categories.some((c) => c.id === categoryRaw)
      ? categoryRaw
      : CATEGORY_ALL;

  const filtered = sortTasks(
    tasks.filter((t) => {
      if (status === "open" && t.is_completed) return false;
      if (status === "done" && !t.is_completed) return false;
      if (category === CATEGORY_NONE && t.category_id !== null) return false;
      if (
        category !== CATEGORY_ALL &&
        category !== CATEGORY_NONE &&
        t.category_id !== category
      )
        return false;
      return true;
    }),
    sort,
  );

  const today = todayInTokyo();
  const openCount = tasks.filter((t) => !t.is_completed).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-sm text-slate-600">
          未完了 <span className="font-bold text-slate-900">{openCount}</span> 件 ／ 全{" "}
          {tasks.length} 件
        </p>
        {!creating && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="tap w-full rounded-lg bg-blue-600 px-4 font-medium text-white hover:bg-blue-700 sm:w-auto"
          >
            ＋ 新しいタスク
          </button>
        )}
      </div>

      {creating && (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-3 font-bold">新しいタスク</h2>
          <TaskForm
            categories={categories}
            onDone={() => setCreating(false)}
            onCancel={() => setCreating(false)}
          />
        </div>
      )}

      <Filters categories={categories} status={status} category={category} sort={sort} />

      <div className="hidden px-3 text-xs text-slate-500 md:flex md:gap-3">
        <span className="w-7" />
        <div className="grid flex-1 grid-cols-[1fr_11rem_4.5rem_8rem] gap-3">
          <span>タイトル</span>
          <span>期限日</span>
          <span>優先度</span>
          <span>カテゴリ</span>
        </div>
        <span className="w-[5.5rem]" />
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          {tasks.length === 0
            ? "タスクはまだありません。「＋ 新しいタスク」から追加してください。"
            : "条件に合うタスクはありません。"}
        </p>
      ) : (
        <ul className="space-y-2">
          {filtered.map((t) => (
            <TaskItem key={t.id} task={t} categories={categories} today={today} />
          ))}
        </ul>
      )}
    </div>
  );
}
