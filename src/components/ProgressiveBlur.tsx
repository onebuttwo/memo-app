// 위쪽은 또렷하고 아래로 갈수록 점점 흐려지는 블러 띠.
// 흐림 정도가 다른 얇은 층을 여러 장 겹치고, 층마다 마스크로 켜지는 위치를 다르게 해서 부드럽게 이어 보이게 한다.
const BLUR_STEPS = [2, 3, 5, 8, 12]; // px. 겹치면 맨 아래에서 가장 강하다
const STEP = 18; // 다음 층이 켜지기 시작하는 위치(%)
const FADE = 25; // 한 층이 완전히 켜지는 데 걸리는 구간(%)

/**
 * 가장 가까운 position 기준 부모 안쪽을 덮는다. 클릭은 아래 화면으로 그대로 통과한다.
 * 부모가 위치를 정해 주고(top/bottom/inset), 이 컴포넌트는 그 영역을 채운다.
 */
type ProgressiveBlurProps = {
  className?: string;
  /** true면 아래가 또렷하고 위로 갈수록 강해진다(화면 위쪽에 붙일 때) */
  reverse?: boolean;
};

export function ProgressiveBlur({ className = "", reverse = false }: ProgressiveBlurProps) {
  const dir = reverse ? "to top" : "to bottom";
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute ${className}`}>
      {BLUR_STEPS.map((blur, i) => {
        const from = i * STEP;
        const mask = `linear-gradient(${dir}, transparent ${from}%, black ${from + FADE}%)`;
        const filter = `blur(${blur}px)`;
        return (
          <div
            key={blur}
            className="absolute inset-0"
            style={{
              backdropFilter: filter,
              WebkitBackdropFilter: filter,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
          />
        );
      })}
    </div>
  );
}
