import Link from "next/link";
import { Icon, type IconName } from "./Icon";

type IconButtonProps = {
  icon: IconName;
  label: string;
  href?: string;
  onClick?: () => void;
};

// 40×40 누르는 영역 가운데에 24px 아이콘. 색은 글자색을 따른다.
export function IconButton({ icon, label, href, onClick }: IconButtonProps) {
  const className =
    "flex size-10 items-center justify-center rounded-sm text-text-primary";
  const content = <Icon name={icon} size={24} />;
  if (href) {
    return (
      <Link href={href} aria-label={label} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} onClick={onClick} className={className}>
      {content}
    </button>
  );
}
