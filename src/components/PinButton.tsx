"use client";

import { setPinned, useMemos } from "@/lib/memo-store";
import { Icon } from "./Icon";

// 상세 화면의 고정 버튼. 고정하면 홈의 '고정한 메모'로 올라간다.
export function PinButton({ id }: { id: number }) {
  const memo = useMemos().memos.find((m) => m.id === id);
  const pinned = memo?.pinned ?? false;

  return (
    <button
      type="button"
      aria-label={pinned ? "고정 해제" : "고정"}
      aria-pressed={pinned}
      disabled={!memo}
      onClick={() => setPinned(id, !pinned).catch(() => {})}
      className={`flex size-10 items-center justify-center rounded-sm ${
        pinned ? "bg-label-blue-soft text-primary" : "text-text-primary"
      }`}
    >
      <Icon name="pin-large" size={24} />
    </button>
  );
}
