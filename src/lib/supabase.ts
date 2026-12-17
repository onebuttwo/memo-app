import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

/** Supabase 클라이언트. 접속 주소와 공개 키는 .env.local에서 읽는다. */
export function getSupabase(): SupabaseClient {
  if (client) return client;
  // NEXT_PUBLIC_ 값은 이름을 그대로 써야 브라우저 코드에 들어간다
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      ".env.local에 NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY를 넣고 개발 서버를 다시 시작해 주세요.",
    );
  }
  client = createClient(url, key);
  return client;
}
