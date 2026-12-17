type FormatButtonProps = {
  label: string;
  active?: boolean;
  onClick: () => void;
};

// 서식 버튼. 커서가 있는 글자의 서식은 active로 보인다.
export function FormatButton({ label, active = false, onClick }: FormatButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      // 누르는 순간 글자 선택이 풀리지 않게 한다
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex h-9 items-center justify-center rounded-sm px-space-12 text-label-md whitespace-nowrap ${
        active ? "bg-label-blue-soft text-primary" : "text-text-secondary"
      }`}
    >
      {label}
    </button>
  );
}
