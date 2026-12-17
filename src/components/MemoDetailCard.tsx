"use client";

import { Badge } from "@/components/Badge";
import {
  countChars,
  createdLabel,
  editedLabel,
  type Block,
} from "@/data/memos";
import { useMemos } from "@/lib/memo-store";

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2 className="text-title-lg text-text-primary">{block.text}</h2>;
    case "h3":
      return <h3 className="text-title-md text-text-primary">{block.text}</h3>;
    case "p":
      return (
        <p className="whitespace-pre-line text-body-md text-text-secondary">
          {block.parts.map((part, i) =>
            typeof part === "string" ? (
              part
            ) : (
              <b key={i} className="text-label-md text-text-primary">
                {part.b}
              </b>
            ),
          )}
        </p>
      );
    case "list":
      return (
        <ul className="flex flex-col gap-space-4">
          {block.items.map((item) => (
            <li key={item} className="flex gap-space-8 text-body-md text-text-secondary">
              <span aria-hidden="true">•</span>
              <span className="min-w-0 flex-1">{item}</span>
            </li>
          ))}
        </ul>
      );
  }
}

// 상세 화면의 메모 내용. 메모는 Supabase에서 읽어 오므로 불러온 뒤에 찾는다.
export function MemoDetailCard({ id }: { id: number }) {
  const { memos, loading, error } = useMemos();
  const memo = memos.find((m) => m.id === id);

  if (!memo) {
    if (loading) return null;
    return (
      <p className="text-body-md text-text-secondary">
        {error ? `메모를 불러오지 못했어요. ${error}` : "메모를 찾을 수 없어요."}
      </p>
    );
  }

  return (
    <>
      <div className="flex items-center gap-space-8">
        <Badge label={memo.category} color={memo.color} />
        <span className="text-caption-sm text-text-muted">{createdLabel(memo)}</span>
      </div>
      <h1 className="text-heading-lg text-text-primary">{memo.title}</h1>
      <hr className="h-px border-0 bg-border-default" />
      <div className="flex flex-col gap-space-12">
        {memo.body.map((block, i) => (
          <BlockView key={i} block={block} />
        ))}
      </div>
      <p className="text-caption-sm text-text-muted">
        {countChars(memo)}자 · {editedLabel(memo)} 수정
      </p>
    </>
  );
}
