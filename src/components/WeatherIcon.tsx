export type Weather = "clear" | "cloudy" | "fog" | "rain" | "snow" | "thunder";

export const WEATHER_LABEL: Record<Weather, string> = {
  clear: "맑음",
  cloudy: "흐림",
  fog: "안개",
  rain: "비",
  snow: "눈",
  thunder: "뇌우",
};

const CLOUD = "M7.5 17.5h9a4 4 0 0 0 .6-7.96 5.5 5.5 0 0 0-10.5 1.3A3.35 3.35 0 0 0 7.5 17.5z";

// 아래쪽 장식(비·눈·번개)은 구름을 위로 올리고 그 밑에 그린다
const SHAPES: Record<Weather, React.ReactNode> = {
  clear: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  cloudy: <path d={CLOUD} transform="translate(0 1)" />,
  fog: <path d="M4 8h16M3 12h18M6 16h12M9 20h6" />,
  rain: (
    <>
      <path d={CLOUD} transform="translate(0 -3)" />
      <path d="M8 18.5l-1 2.5M12 18.5l-1 2.5M16 18.5l-1 2.5" />
    </>
  ),
  snow: (
    <>
      <path d={CLOUD} transform="translate(0 -3)" />
      <path d="M8 19v.01M12 20.5v.01M16 19v.01" strokeWidth="2.4" />
    </>
  ),
  thunder: (
    <>
      <path d={CLOUD} transform="translate(0 -3)" />
      <path d="M12.5 15.5l-2 3h3l-2 3" />
    </>
  ),
};

type WeatherIconProps = {
  weather: Weather;
  size: number;
};

// 선으로만 그린 흑백 날씨 아이콘. 색은 글자색(currentColor)을 따라 다크 모드에서도 같이 바뀐다.
export function WeatherIcon({ weather, size }: WeatherIconProps) {
  return (
    <svg
      role="img"
      aria-label={WEATHER_LABEL[weather]}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      style={{ fill: "none" }} // 전역 svg { fill: currentColor } 규칙보다 앞서도록 인라인으로 둔다
    >
      <title>{WEATHER_LABEL[weather]}</title>
      {SHAPES[weather]}
    </svg>
  );
}
