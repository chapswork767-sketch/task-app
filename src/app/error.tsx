"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-3 rounded-lg border border-red-200 bg-red-50 p-6">
      <h2 className="font-bold text-red-700">データを読み込めませんでした</h2>
      {/* 本番ではエラーの詳細（キー未設定などの内部情報）を表示しない */}
      <p className="text-sm text-red-700">
        {process.env.NODE_ENV === "development"
          ? error.message
          : "時間をおいて再度お試しください。"}
      </p>
      <button
        type="button"
        onClick={reset}
        className="tap rounded-md border border-red-300 bg-white px-4 text-sm"
      >
        再読み込み
      </button>
    </div>
  );
}
