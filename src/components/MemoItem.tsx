import Link from "next/link";
import { Icon } from "./Icon";

export type MemoColor = "blue" | "green" | "orange" | "pink";

const TILE: Record<MemoColor, string> = {
  blue: "bg-label-blue-soft text-label-blue",
  green: "bg-label-green-soft text-label-green",
  orange: "bg-label-orange-soft text-label-orange",
  pink: "bg-label-pink-soft text-label-pink",
};

type MemoItemProps = {
  id: number;
  title: string;
  preview: string;
  date: string;
  color: MemoColor;
};

export function MemoItem({ id, title, preview, date, color }: MemoItemProps) {
  return (
    <Link
      href={`/memo/${id}`}
      className="flex h-[72px] items-center gap-space-16 px-space-20 py-space-12"
    >
      <div
        className={`flex size-11 shrink-0 items-center justify-center rounded-sm ${TILE[color]}`}
      >
        <Icon name="note" size={22} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-space-4">
        <p className="text-title-md text-text-primary">{title}</p>
        <p className="truncate text-body-sm text-text-secondary">{preview}</p>
      </div>
      <p className="shrink-0 text-caption-sm whitespace-nowrap text-text-muted">{date}</p>
    </Link>
  );
}
