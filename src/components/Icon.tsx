// 선 아이콘. 원본 SVG는 모양(마스크)으로만 쓰고 색은 글자색(currentColor)을 따른다.
const ICONS = {
  plus: "/icons/plus.svg",
  pin: "/icons/pin.svg",
  "chevron-right": "/icons/chevron-right.svg",
  note: "/icons/note-blue.svg",
  "pin-large": "/icons/pin-24.svg",
  share: "/icons/share.svg",
  more: "/icons/more.svg",
  "chevron-left": "/icons/chevron-left.svg",
} as const;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  size: number;
  className?: string;
};

export function Icon({ name, size, className = "" }: IconProps) {
  const mask = `url(${ICONS[name]}) center / contain no-repeat`;
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{ width: size, height: size, mask, WebkitMask: mask }}
    />
  );
}
