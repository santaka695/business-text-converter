import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, sessionCookieBase } from "@/lib/auth-session";

/** 認証の有無に関わらず Cookie を削除する（未ログインでも 204 でよい） */
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    ...sessionCookieBase(),
    maxAge: 0,
    expires: new Date(0),
  });
  return res;
}
