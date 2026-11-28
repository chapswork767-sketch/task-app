import { Suspense } from "react";
import { connection } from "next/server";
import { getCategories, getTasks } from "@/lib/data";
import { TaskBoard } from "@/components/TaskBoard";

// リクエストごとに Supabase から最新のデータを取得する
async function TaskData() {
  await connection();
  const [tasks, categories] = await Promise.all([getTasks(), getCategories()]);
  return <TaskBoard tasks={tasks} categories={categories} />;
}

export default function Home() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">タスク</h1>
      {/* 取得待ちの表示。TaskBoard 内の useSearchParams もこの境界で受ける */}
      <Suspense fallback={<p className="text-sm text-slate-500">読み込み中…</p>}>
        <TaskData />
      </Suspense>
    </div>
  );
}
