"use client";

import { useRouter } from "next/navigation";
import {
  CATEGORY_ALL,
  CATEGORY_NONE,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  type Category,
  type SortKey,
  type StatusKey,
} from "@/lib/types";

type Props = {
  categories: Category[];
  status: StatusKey;
  category: string;
  sort: SortKey;
};

export function Filters({ categories, status, category, sort }: Props) {
  const router = useRouter();

  // 条件はURLに保持する。初期値はURLから省く。
  function update(key: "status" | "category" | "sort", value: string) {
    const next = { status, category, sort, [key]: value };
    const params = new URLSearchParams();
    if (next.status !== "all") params.set("status", next.status);
    if (next.category !== CATEGORY_ALL) params.set("category", next.category);
    if (next.sort !== "due") params.set("sort", next.sort);
    const qs = params.toString();
    router.replace(qs ? `/?${qs}` : "/", { scroll: false });
  }

  const select = "tap mt-1 w-full rounded-md border border-slate-300 bg-white px-2 text-sm text-slate-900";

  return (
    <div className="grid grid-cols-3 gap-2">
      <label className="text-xs text-slate-500">
        状態
        <select
          value={status}
          onChange={(e) => update("status", e.target.value)}
          className={select}
        >
          {Object.entries(STATUS_OPTIONS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs text-slate-500">
        カテゴリ
        <select
          value={category}
          onChange={(e) => update("category", e.target.value)}
          className={select}
        >
          <option value={CATEGORY_ALL}>すべて</option>
          <option value={CATEGORY_NONE}>未分類</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs text-slate-500">
        並び替え
        <select
          value={sort}
          onChange={(e) => update("sort", e.target.value)}
          className={select}
        >
          {Object.entries(SORT_OPTIONS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
