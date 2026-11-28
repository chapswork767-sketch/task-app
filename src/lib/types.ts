export const PRIORITIES = ["high", "medium", "low"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const PRIORITY_LABEL: Record<Priority, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

export const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

// 要件定義書 5章のカラムに合わせる（次の段階で Supabase のテーブルと対応させる）
export type Category = {
  id: string;
  name: string;
  created_at: string;
};

export type Task = {
  id: string;
  title: string;
  memo: string | null;
  due_date: string | null; // YYYY-MM-DD
  priority: Priority;
  is_completed: boolean;
  category_id: string | null;
  created_at: string;
  updated_at: string;
};

export type TaskInput = {
  title: string;
  memo: string | null;
  due_date: string | null;
  priority: Priority;
  category_id: string | null;
};

// フォームの生の入力値（検証前）
export type TaskFormValues = {
  title: string;
  memo: string;
  due_date: string;
  priority: string;
  category_id: string;
};

export type Result = { error?: string };

export const SORT_OPTIONS = {
  due: "期限日順",
  priority: "優先度順",
  created: "作成日順",
} as const;
export type SortKey = keyof typeof SORT_OPTIONS;

export const STATUS_OPTIONS = {
  all: "すべて",
  open: "未完了",
  done: "完了",
} as const;
export type StatusKey = keyof typeof STATUS_OPTIONS;

// カテゴリ絞り込みの特別な値
export const CATEGORY_ALL = "";
export const CATEGORY_NONE = "none";
