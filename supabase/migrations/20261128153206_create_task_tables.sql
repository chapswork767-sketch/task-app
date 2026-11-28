-- タスク管理アプリ MVP: テーブルとアクセス制限（RLS）の作成
-- つなぎ先: https://rombovilaufyysfbwdvr.supabase.co
-- 要件定義書 5章に対応。まだ反映していません。
--
-- 注意: `if not exists` は付けていません。同名のテーブルがすでにある場合は
-- 何も変更せずにエラーで止まり、意図しない上書きを防ぎます。

-- =========================================================
-- 1. テーブル
-- =========================================================

-- カテゴリ（1タスクにつき1つ）
create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique
             check (char_length(name) between 1 and 30),
  created_at timestamptz not null default now()
);

-- タスク
create table public.tasks (
  id           uuid primary key default gen_random_uuid(),
  title        text not null
               check (char_length(title) between 1 and 100),
  memo         text
               check (char_length(memo) <= 1000),
  due_date     date,
  priority     text not null default 'medium'
               check (priority in ('high', 'medium', 'low')),
  is_completed boolean not null default false,
  -- カテゴリを削除しても、タスクは消さずに「未分類」(null) にする（F-12）
  category_id  uuid references public.categories (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- カテゴリ絞り込みと、カテゴリ削除時の更新を速くするため
create index tasks_category_id_idx on public.tasks (category_id);

-- =========================================================
-- 2. アクセス制限（RLS）
-- =========================================================

-- RLS を有効にする。ポリシー（許可ルール）は1つも作らないので、
-- ブラウザ用のキー（anon / publishable）やログイン済みユーザーからは、
-- 読み書きがすべて拒否される。
-- アプリはサーバー側で secret（service_role）キーを使って接続する。
-- このキーは RLS の対象外なので、読み書きできる。
alter table public.categories enable row level security;
alter table public.tasks      enable row level security;

-- 念のための二重の対策: ブラウザ側の役割（anon / authenticated）から、
-- テーブルへの権限そのものを取り上げる。
-- （プロジェクト作成時の「新しいテーブルへ自動でアクセス権を付与」の設定により、
--   最初は権限が付いているため、ここで外す）
revoke all on table public.categories from anon, authenticated;
revoke all on table public.tasks      from anon, authenticated;
