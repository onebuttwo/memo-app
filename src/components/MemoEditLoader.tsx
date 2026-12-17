"use client";

import { MemoEditor } from "@/components/MemoEditor";
import { useMemos } from "@/lib/memo-store";

// 수정 화면. 메모는 Supabase에서 읽어 오므로 불러온 뒤에 찾는다.
export function MemoEditLoader({ id }: { id: number }) {
  const { memos, loading, error } = useMemos();
  const memo = memos.find((m) => m.id === id);

  if (memo) return <MemoEditor memo={memo} />;
  if (loading) return null;
  return (
    <p className="px-space-16 pt-space-64 text-body-md text-text-secondary">
      {error ? `메모를 불러오지 못했어요. ${error}` : "메모를 찾을 수 없어요."}
    </p>
  );
}
