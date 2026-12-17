"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { WeatherIcon, type Weather } from "@/components/WeatherIcon";

// 서울 기준 오늘 날짜와 요일: 12월 17일 목요일
const seoulToday = () =>
  new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());

// 서울의 현재 날씨(Open-Meteo, 키 없이 쓸 수 있는 무료 날씨 API)
const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.978&current=weather_code&timezone=Asia%2FSeoul";

// 날씨 코드를 아이콘 종류로 바꾼다
function weatherOf(code: number): Weather {
  if (code <= 1) return "clear";
  if (code <= 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 71 && code <= 77) return "snow";
  if (code === 85 || code === 86) return "snow";
  if (code >= 95) return "thunder";
  return "rain"; // 51~67 이슬비·비, 80~82 소나기
}

/** 홈 맨 위 회색 줄: 오늘 날짜·요일(서울 기준)과 날씨 */
export function TodayLine() {
  // 서버 렌더링 때는 빈 값, 브라우저에서 화면이 붙은 뒤 오늘 날짜로 채운다
  const today = useSyncExternalStore(
    () => () => {},
    seoulToday,
    () => "",
  );
  const [weather, setWeather] = useState<Weather | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(WEATHER_URL, { signal: controller.signal })
      .then((res) => res.json())
      .then((data: { current?: { weather_code?: number } }) => {
        const code = data.current?.weather_code;
        if (typeof code === "number") setWeather(weatherOf(code));
      })
      .catch(() => {}); // 날씨를 못 가져오면 날짜만 보여 준다
    return () => controller.abort();
  }, []);

  return (
    <p className="flex min-h-[22px] items-center gap-space-4 text-caption-md text-text-muted">
      {today}
      {today && weather && <WeatherIcon weather={weather} size={18} />}
    </p>
  );
}
