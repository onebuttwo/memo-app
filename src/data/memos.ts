import type { MemoColor } from "@/components/MemoItem";

// 본문 한 줄: 문자열은 일반 글, { b }는 굵은 글
export type Inline = string | { b: string };

export type Block =
  | { type: "h2" | "h3"; text: string }
  | { type: "p"; parts: Inline[] }
  | { type: "list"; items: string[] };

export type Memo = {
  id: number;
  title: string;
  preview: string;
  color: MemoColor;
  category: string;
  pinned: boolean;
  body: Block[];
  /** 작성 시각(ISO 문자열) */
  createdAt: string;
  /** 마지막으로 고친 시각(ISO 문자열). 고친 적이 없으면 null */
  editedAt: string | null;
};

/** Supabase `memos` 표의 한 행 */
export type MemoRow = {
  id: number;
  title: string;
  preview: string;
  color: MemoColor;
  category: string;
  pinned: boolean;
  body: Block[];
  created_at: string;
  edited_at: string | null;
};

export const rowToMemo = (row: MemoRow): Memo => ({
  id: row.id,
  title: row.title,
  preview: row.preview,
  color: row.color,
  category: row.category,
  pinned: row.pinned,
  body: row.body,
  createdAt: row.created_at,
  editedAt: row.edited_at,
});

// 본문 글자 수(공백·줄바꿈 제외)
export function countChars(memo: Memo): number {
  const text = memo.body
    .map((b) =>
      b.type === "list"
        ? b.items.join("")
        : b.type === "p"
          ? b.parts.map((p) => (typeof p === "string" ? p : p.b)).join("")
          : b.text,
    )
    .join("");
  return text.replace(/\s/g, "").length;
}

const pad = (n: number) => String(n);
const clock = (d: Date) => {
  const h = d.getHours();
  return `${h < 12 ? "오전" : "오후"} ${h % 12 === 0 ? 12 : h % 12}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const monthDay = (d: Date) => `${pad(d.getMonth() + 1)}월 ${pad(d.getDate())}일`;
const dayDiff = (d: Date) => {
  const a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const now = new Date();
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((b - a) / 86_400_000);
};

/** 홈 목록 오른쪽 날짜: 오늘 / 어제 / 10월 27일 */
export function dateLabel(m: Memo): string {
  const d = new Date(m.createdAt);
  const diff = dayDiff(d);
  return diff === 0 ? "오늘" : diff === 1 ? "어제" : monthDay(d);
}

/** 상세 화면 상단 작성 시각: 10월 29일 오전 9:12 */
export function createdLabel(m: Memo): string {
  const d = new Date(m.createdAt);
  return `${monthDay(d)} ${clock(d)}`;
}

/** 상세 화면 하단 수정 시각: 오늘 오전 9:12 */
export function editedLabel(m: Memo): string {
  const d = new Date(m.editedAt ?? m.createdAt);
  return `${dayDiff(d) === 0 ? "오늘" : monthDay(d)} ${clock(d)}`;
}
