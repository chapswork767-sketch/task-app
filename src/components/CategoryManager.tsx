"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { createCategory, deleteCategory, renameCategory } from "@/app/actions";
import { CATEGORY_NAME_MAX } from "@/lib/validation";
import type { Category } from "@/lib/types";

function CreateForm() {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = inputRef.current?.value ?? "";
    startTransition(async () => {
      const res = await createCategory(name);
      setError(res.error);
      if (!res.error && inputRef.current) inputRef.current.value = "";
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-2 rounded-lg border border-slate-200 bg-white p-4"
    >
      <div className="flex gap-2">
        <input
          ref={inputRef}
          maxLength={CATEGORY_NAME_MAX}
          placeholder="新しいカテゴリ名（例：仕事）"
          aria-label="新しいカテゴリ名"
          className="tap min-w-0 flex-1 rounded-md border border-slate-300 px-3"
        />
        <button
          type="submit"
          disabled={pending}
          className="tap rounded-md bg-blue-600 px-4 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? "追加中…" : "追加"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}

function Row({ category }: { category: Category }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = inputRef.current?.value ?? "";
    startTransition(async () => {
      const res = await renameCategory(category.id, name);
      if (res.error) {
        setError(res.error);
        return;
      }
      setError(undefined);
      setEditing(false);
    });
  }

  function onDelete() {
    if (
      !confirm(
        `カテゴリ「${category.name}」を削除しますか？\nこのカテゴリのタスクは「未分類」になります。`,
      )
    )
      return;
    startTransition(async () => {
      const res = await deleteCategory(category.id);
      setError(res.error);
    });
  }

  if (editing) {
    return (
      <li className="p-3">
        <form onSubmit={onSubmit} noValidate className="flex gap-2">
          <input
            ref={inputRef}
            defaultValue={category.name}
            maxLength={CATEGORY_NAME_MAX}
            aria-label="カテゴリ名"
            autoFocus
            className="tap min-w-0 flex-1 rounded-md border border-slate-300 px-3"
          />
          <button
            type="submit"
            disabled={pending}
            className="tap rounded-md bg-blue-600 px-3 text-sm font-medium text-white disabled:opacity-50"
          >
            保存
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setError(undefined);
            }}
            disabled={pending}
            className="tap rounded-md border border-slate-300 px-3 text-sm"
          >
            取消
          </button>
        </form>
        {error && (
          <p role="alert" className="mt-1 text-sm text-red-600">
            {error}
          </p>
        )}
      </li>
    );
  }

  return (
    <li className={`p-3 ${pending ? "opacity-60" : ""}`}>
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 break-all">{category.name}</span>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="tap rounded-md border border-slate-300 px-3 text-sm hover:bg-slate-50"
        >
          名前変更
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
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </li>
  );
}

export function CategoryManager({ categories }: { categories: Category[] }) {
  return (
    <div className="space-y-6">
      <CreateForm />
      {categories.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          カテゴリはまだありません。上のフォームから追加してください。
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {categories.map((c) => (
            <Row key={c.id} category={c} />
          ))}
        </ul>
      )}
      <p className="text-xs text-slate-500">
        カテゴリを削除しても、そのカテゴリのタスクは「未分類」として残ります。
      </p>
    </div>
  );
}
