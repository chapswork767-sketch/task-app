import { PRIORITIES, type Category, type Priority, type TaskInput } from "./types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const TITLE_MAX = 100;
export const MEMO_MAX = 1000;
export const CATEGORY_NAME_MAX = 30;

function isRealDate(s: string): boolean {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// フォームの生の値を検証し、保存用に整えて返す。エラー時は文字列を返す。
export function parseTaskInput(raw: {
  title: string;
  memo: string;
  due_date: string;
  priority: string;
  category_id: string;
}): TaskInput | string {
  const title = raw.title.trim();
  const memo = raw.memo.trim();
  const due = raw.due_date.trim();

  if (!title) return "タイトルを入力してください。";
  if (title.length > TITLE_MAX)
    return `タイトルは${TITLE_MAX}文字以内で入力してください。`;
  if (memo.length > MEMO_MAX)
    return `メモは${MEMO_MAX}文字以内で入力してください。`;
  if (due && !isRealDate(due)) return "期限日の形式が正しくありません。";
  if (!PRIORITIES.includes(raw.priority as Priority))
    return "優先度の値が正しくありません。";

  return {
    title,
    memo: memo || null,
    due_date: due || null,
    priority: raw.priority as Priority,
    category_id: raw.category_id || null,
  };
}

// カテゴリ名を検証して整えた名前を返す。エラー時は { error } を返す。
export function parseCategoryName(
  raw: string,
  existing: Category[],
  selfId?: string,
): string | { error: string } {
  const name = raw.trim();
  if (!name) return { error: "カテゴリ名を入力してください。" };
  if (name.length > CATEGORY_NAME_MAX)
    return {
      error: `カテゴリ名は${CATEGORY_NAME_MAX}文字以内で入力してください。`,
    };
  if (existing.some((c) => c.id !== selfId && c.name === name))
    return { error: "同じ名前のカテゴリがすでにあります。" };
  return name;
}
