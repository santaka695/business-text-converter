import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  sessionCookieBase,
  SESSION_MAX_AGE_SEC,
} from "@/lib/auth-session";
import { jsonError, jsonOk } from "@/lib/api-response";

export async function POST(request: Request) {
  const appPassword = process.env.APP_PASSWORD;
  const authSecret = process.env.AUTH_SECRET;

  if (!appPassword || !authSecret) {
    return jsonError(
      500,
      "INTERNAL_ERROR",
      "サーバー設定が不完全です。管理者に連絡してください。",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "リクエストの形式が正しくありません。");
  }

  const password =
    typeof body === "object" && body !== null && "password" in body
      ? (body as { password: unknown }).password
      : undefined;

  if (typeof password !== "string") {
    return jsonError(400, "VALIDATION_ERROR", "パスワードを入力してください。");
  }

  if (password !== appPassword) {
    return jsonError(
      401,
      "INVALID_PASSWORD",
      "パスワードが正しくありません。",
    );
  }

  const token = await createSessionToken(authSecret);
  const res = jsonOk({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    ...sessionCookieBase(),
    maxAge: SESSION_MAX_AGE_SEC,
  });
  return res;
}
