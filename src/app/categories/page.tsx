import { Suspense } from "react";
import { connection } from "next/server";
import { getCategories } from "@/lib/data";
import { CategoryManager } from "@/components/CategoryManager";

async function CategoryData() {
  await connection();
  const categories = await getCategories();
  return <CategoryManager categories={categories} />;
}

export default function CategoriesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">カテゴリ管理</h1>
      <Suspense fallback={<p className="text-sm text-slate-500">読み込み中…</p>}>
        <CategoryData />
      </Suspense>
    </div>
  );
}
