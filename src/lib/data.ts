import "server-only";
import { getSupabase } from "./supabase";
import type { Category, Task } from "./types";

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await getSupabase()
    .from("categories")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw new Error(`カテゴリの取得に失敗しました: ${error.message}`);
  return data as Category[];
}

export async function getTasks(): Promise<Task[]> {
  const { data, error } = await getSupabase()
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`タスクの取得に失敗しました: ${error.message}`);
  return data as Task[];
}
