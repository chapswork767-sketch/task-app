"use server";

import { revalidatePath } from "next/cache";
import { getSupabase } from "@/lib/supabase";
import { getCategories } from "@/lib/data";
import { parseCategoryName, parseTaskInput } from "@/lib/validation";
import type { Result, TaskFormValues } from "@/lib/types";

// Server Action は外部から直接 POST できるため、引数は必ずここで検証する。
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isString(v: unknown): v is string {
  return typeof v === "string";
}

function refreshAll() {
  revalidatePath("/");
  revalidatePath("/categories");
}

// 想定外の例外（キー未設定・通信エラーなど）も画面に出せる形にする
function fail(prefix: string, e: unknown): Result {
  const message = e instanceof Error ? e.message : String(e);
  return { error: `${prefix}: ${message}` };
}

// ---------- タスク ----------

function normalizeValues(v: TaskFormValues): TaskFormValues | null {
  if (
    !v ||
    !isString(v.title) ||
    !isString(v.memo) ||
    !isString(v.due_date) ||
    !isString(v.priority) ||
    !isString(v.category_id)
  )
    return null;
  return v;
}

export async function createTask(values: TaskFormValues): Promise<Result> {
  const v = normalizeValues(values);
  if (!v) return { error: "入力内容が正しくありません。" };
  const input = parseTaskInput(v);
  if (typeof input === "string") return { error: input };
  if (input.category_id && !UUID_RE.test(input.category_id))
    return { error: "カテゴリの値が正しくありません。" };

  try {
    const { error } = await getSupabase().from("tasks").insert(input);
    if (error) return { error: `保存に失敗しました: ${error.message}` };
  } catch (e) {
    return fail("保存に失敗しました", e);
  }
  refreshAll();
  return {};
}

export async function updateTask(
  id: string,
  values: TaskFormValues,
): Promise<Result> {
  if (!isString(id) || !UUID_RE.test(id))
    return { error: "タスクIDが正しくありません。" };
  const v = normalizeValues(values);
  if (!v) return { error: "入力内容が正しくありません。" };
  const input = parseTaskInput(v);
  if (typeof input === "string") return { error: input };
  if (input.category_id && !UUID_RE.test(input.category_id))
    return { error: "カテゴリの値が正しくありません。" };

  try {
    const { error } = await getSupabase()
      .from("tasks")
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return { error: `保存に失敗しました: ${error.message}` };
  } catch (e) {
    return fail("保存に失敗しました", e);
  }
  refreshAll();
  return {};
}

export async function toggleTask(
  id: string,
  isCompleted: boolean,
): Promise<Result> {
  if (!isString(id) || !UUID_RE.test(id))
    return { error: "タスクIDが正しくありません。" };
  if (typeof isCompleted !== "boolean")
    return { error: "完了状態の値が正しくありません。" };

  try {
    const { error } = await getSupabase()
      .from("tasks")
      .update({ is_completed: isCompleted, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return { error: `更新に失敗しました: ${error.message}` };
  } catch (e) {
    return fail("更新に失敗しました", e);
  }
  refreshAll();
  return {};
}

export async function deleteTask(id: string): Promise<Result> {
  if (!isString(id) || !UUID_RE.test(id))
    return { error: "タスクIDが正しくありません。" };

  try {
    const { error } = await getSupabase().from("tasks").delete().eq("id", id);
    if (error) return { error: `削除に失敗しました: ${error.message}` };
  } catch (e) {
    return fail("削除に失敗しました", e);
  }
  refreshAll();
  return {};
}

// ---------- カテゴリ ----------

export async function createCategory(name: string): Promise<Result> {
  if (!isString(name)) return { error: "カテゴリ名が正しくありません。" };

  try {
    const parsed = parseCategoryName(name, await getCategories());
    if (typeof parsed !== "string") return parsed;

    const { error } = await getSupabase()
      .from("categories")
      .insert({ name: parsed });
    // 23505 = 一意制約違反（同時に同じ名前を登録した場合の保険）
    if (error?.code === "23505")
      return { error: "同じ名前のカテゴリがすでにあります。" };
    if (error) return { error: `保存に失敗しました: ${error.message}` };
  } catch (e) {
    return fail("保存に失敗しました", e);
  }
  refreshAll();
  return {};
}

export async function renameCategory(
  id: string,
  name: string,
): Promise<Result> {
  if (!isString(id) || !UUID_RE.test(id))
    return { error: "カテゴリIDが正しくありません。" };
  if (!isString(name)) return { error: "カテゴリ名が正しくありません。" };

  try {
    const parsed = parseCategoryName(name, await getCategories(), id);
    if (typeof parsed !== "string") return parsed;

    const { error } = await getSupabase()
      .from("categories")
      .update({ name: parsed })
      .eq("id", id);
    if (error?.code === "23505")
      return { error: "同じ名前のカテゴリがすでにあります。" };
    if (error) return { error: `保存に失敗しました: ${error.message}` };
  } catch (e) {
    return fail("保存に失敗しました", e);
  }
  refreshAll();
  return {};
}

export async function deleteCategory(id: string): Promise<Result> {
  if (!isString(id) || !UUID_RE.test(id))
    return { error: "カテゴリIDが正しくありません。" };

  try {
    // tasks.category_id は ON DELETE SET NULL のため、タスクは「未分類」として残る（F-12）
    const { error } = await getSupabase()
      .from("categories")
      .delete()
      .eq("id", id);
    if (error) return { error: `削除に失敗しました: ${error.message}` };
  } catch (e) {
    return fail("削除に失敗しました", e);
  }
  refreshAll();
  return {};
}
