import Link from "next/link";
import type { ReactNode } from "react";

type ButtonProps = {
  children: ReactNode;
  icon?: ReactNode;
  onClick?: () => void;
  /** 다른 화면으로 이동하는 버튼이면 주소를 준다 */
  href?: string;
};

const CLASS =
  "flex h-14 w-full items-center justify-center gap-space-8 rounded-md bg-primary px-space-24 text-button-md text-text-on-primary";

// 화면의 주 버튼. 화면마다 하나, 아래쪽에 가로로 꽉 차게 붙는다.
export function ButtonPrimary({ children, icon, onClick, href }: ButtonProps) {
  if (href) {
    return (
      <Link href={href} className={CLASS}>
        {icon}
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={CLASS}>
      {icon}
      {children}
    </button>
  );
}
