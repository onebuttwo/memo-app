"use client";

import { useSyncExternalStore } from "react";
import { rowToMemo, type Block, type Memo, type MemoRow } from "@/data/memos";
import { getSupabase } from "@/lib/supabase";

// ── Supabase에 저장된 메모 ─────────────────────────────────────────

export type MemosState = {
  memos: Memo[];
  /** 처음 불러오는 중 */
  loading: boolean;
  /** 불러오기에 실패했을 때의 안내 문구 */
  error: string | null;
};

const INITIAL: MemosState = { memos: [], loading: true, error: null };

let state: MemosState = INITIAL;
const listeners = new Set<() => void>();
let seq = 0; // 더 늦게 시작한 읽기·쓰기가 있으면 먼저 시작한 읽기 결과는 버린다

function setState(next: MemosState) {
  state = next;
  listeners.forEach((l) => l());
}

const messageOf = (e: unknown) => (e instanceof Error ? e.message : "알 수 없는 오류가 났어요.");

/** Supabase에서 메모를 다시 읽는다. 최신 메모가 위로 온다. */
async function load() {
  const mine = ++seq;
  try {
    const { data, error } = await getSupabase()
      .from("memos")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });
    if (error) throw new Error(error.message);
    if (mine !== seq) return;
    setState({ memos: (data as MemoRow[]).map(rowToMemo), loading: false, error: null });
  } catch (e) {
    if (mine !== seq) return;
    setState({ ...state, loading: false, error: messageOf(e) });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) void load(); // 화면이 열릴 때마다 최신 메모를 읽는다
  const reload = () => void load();
  window.addEventListener("focus", reload); // 다른 기기에서 쓴 글을 돌아왔을 때 반영
  return () => {
    listeners.delete(listener);
    window.removeEventListener("focus", reload);
  };
}

/** Supabase의 메모 목록·불러오는 중·오류 상태 */
export function useMemos(): MemosState {
  return useSyncExternalStore(subscribe, () => state, () => INITIAL);
}

export type MemoInput = Pick<Memo, "title" | "preview" | "category" | "color"> & {
  body: Block[];
};

/** 새 메모를 저장하고 새 id를 돌려준다. */
export async function createMemo(input: MemoInput): Promise<number> {
  const { data, error } = await getSupabase().from("memos").insert(input).select("id").single();
  if (error) throw new Error(error.message);
  await load();
  return data.id as number;
}

/** 메모를 고쳐 저장한다. 수정 시각도 지금으로 바뀐다. */
export async function updateMemo(id: number, input: MemoInput) {
  ++seq;
  const { error } = await getSupabase()
    .from("memos")
    .update({ ...input, edited_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await load();
}

/** 고정 여부를 바꾼다. 화면에는 바로 반영하고, 저장에 실패하면 되돌린다. */
export async function setPinned(id: number, pinned: boolean) {
  ++seq;
  setState({ ...state, memos: state.memos.map((m) => (m.id === id ? { ...m, pinned } : m)) });
  const { error } = await getSupabase().from("memos").update({ pinned }).eq("id", id);
  if (error) {
    await load();
    throw new Error(error.message);
  }
}

// ── 작성 중인 글(임시 저장) ───────────────────────────────────────
// 저장하기 전의 글이라 Supabase가 아니라 이 브라우저에만 둔다.
const DRAFT_KEY = "memo.draft";

export type Draft = {
  title: string;
  category: string;
  color: Memo["color"];
  body: Memo["body"];
};

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

export function storeDraft(draft: Draft) {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY);
}
