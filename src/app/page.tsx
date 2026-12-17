"use client";

import { useState } from "react";
import { ButtonPrimary } from "@/components/Button";
import { CardHeader } from "@/components/CardHeader";
import { Chip } from "@/components/Chip";
import { Icon } from "@/components/Icon";
import { MemoItem } from "@/components/MemoItem";
import { ProgressiveBlur } from "@/components/ProgressiveBlur";
import { TodayLine } from "@/components/TodayLine";
import { dateLabel, type Memo } from "@/data/memos";
import { useMemos } from "@/lib/memo-store";

const FILTERS = ["전체", "업무", "개인", "아이디어"];

export default function Home() {
  const [filter, setFilter] = useState("전체");
  const { memos: all, loading, error } = useMemos();
  const show = (m: Memo) => filter === "전체" || m.category === filter;
  const pinned = all.filter((m) => m.pinned && show(m));
  const recent = all.filter((m) => !m.pinned && show(m));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-space-16 px-space-16 pb-space-34 pt-space-64">
      <main className="flex flex-1 flex-col gap-space-16">
        <header className="flex flex-col gap-space-8 px-space-8">
          <TodayLine />
          <h1 className="text-heading-xl text-text-primary">
            오늘까지 메모를
            <br />
            <span className="text-primary">{loading || error ? "" : `${all.length}개`}</span> 남겼어요
          </h1>
        </header>

        {/* 스크롤해도 맨 위에 붙어 있다. 위아래 여백은 음수 여백으로 상쇄해 원래 배치는 그대로다.
            뒤로 지나가는 목록은 아래 버튼 쪽과 같은 블러(맨 위가 가장 강함)로 흐려진다 */}
        <div className="sticky top-0 z-10 -my-space-12 py-space-12">
          <ProgressiveBlur reverse className="inset-y-0 -mx-space-16 inset-x-0" />
          <nav
            aria-label="분류"
            className="relative flex gap-space-8 overflow-x-auto px-space-4"
          >
            {FILTERS.map((f) => (
              <Chip key={f} label={f} selected={f === filter} onClick={() => setFilter(f)} />
            ))}
          </nav>
        </div>

        {error && (
          <p role="alert" className="px-space-8 text-body-md text-text-secondary">
            메모를 불러오지 못했어요. {error}
          </p>
        )}

        {!loading && !error && all.length === 0 && (
          <p className="px-space-8 text-body-md text-text-secondary">아직 메모가 없어요.</p>
        )}

        {pinned.length > 0 && (
          <section className="flex flex-col overflow-hidden rounded-xl bg-surface-card py-space-8">
            <CardHeader title="고정한 메모" pin />
            {pinned.map((m) => (
              <MemoItem key={m.id} {...m} date={dateLabel(m)} />
            ))}
          </section>
        )}

        {recent.length > 0 && (
          <section className="flex flex-col overflow-hidden rounded-xl bg-surface-card py-space-8">
            <CardHeader title="최근 메모" action />
            {recent.map((m) => (
              <MemoItem key={m.id} {...m} date={dateLabel(m)} />
            ))}
          </section>
        )}
      </main>

      <div className="sticky bottom-space-34">
        {/* 블러는 버튼 높이의 위에서 1/5 지점에서 시작해 앱 맨 아래(버튼 아래 여백 끝)까지, 아래로 갈수록 강해진다 */}
        <ProgressiveBlur className="inset-x-0 -bottom-space-34 top-1/5 -mx-space-16" />
        <div className="relative">
          <ButtonPrimary href="/write" icon={<Icon name="plus" size={20} />}>
            새 메모 쓰기
          </ButtonPrimary>
        </div>
      </div>
    </div>
  );
}
