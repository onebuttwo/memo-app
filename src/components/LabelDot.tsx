import type { MemoColor } from "./MemoItem";

const DOT: Record<MemoColor, string> = {
  blue: "bg-label-blue",
  green: "bg-label-green",
  orange: "bg-label-orange",
  pink: "bg-label-pink",
};

export const COLOR_NAMES: Record<MemoColor, string> = {
  blue: "파랑",
  green: "초록",
  orange: "주황",
  pink: "분홍",
};

type LabelDotProps = {
  color: MemoColor;
  selected?: boolean;
  onClick?: () => void;
};

// 색 라벨 고르기. 고른 색은 바깥에 파란 테두리(2px)가 생긴다.
export function LabelDot({ color, selected = false, onClick }: LabelDotProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={COLOR_NAMES[color]}
      onClick={onClick}
      className={`flex size-8 items-center justify-center rounded-full border-solid border-primary ${
        selected ? "border-2" : "border-0"
      }`}
    >
      <span className={`size-[22px] rounded-full ${DOT[color]}`} />
    </button>
  );
}
