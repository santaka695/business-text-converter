import Anthropic from "@anthropic-ai/sdk";
import { isAuthenticatedRequest } from "@/lib/auth-session";
import { jsonError, jsonOk } from "@/lib/api-response";
import { getToneById, isToneId } from "@/lib/tones";
import { parseConvertJson } from "@/lib/parse-convert-json";

export const runtime = "nodejs";

// Haiku 4.5（エイリアス）。固定は claude-haiku-4-5-20251001 を ANTHROPIC_MODEL に。
const DEFAULT_MODEL = "claude-haiku-4-5";

const SYSTEM = `あなたはビジネスメールの文体を整えるアシスタントです。
用途はメールに限定します。ユーザーが入力した本文の意味・事実は変えず、指定されたトーンに合わせて日本語のメール本文として自然な形に整えてください。

厳守事項:
- 出力は有効な JSON のみ。説明文・マークダウン・コードフェンスは付けない。
- JSON のキーは "subject" と "body" の2つだけ。
- "subject" はそのメールにふさわしい件名を1行で（改行なし）。
- "body" はメールの本文のみ。宛名（〇〇様等）、挨拶（いつもお世話になっております等）、結び（よろしくお願いします等）、署名ブロックは付けない。
- ユーザー本文にない情報（日付・金額・相手の名前等）を捏造しない。

出力例の形式: {"subject":"...","body":"..."}`;

function anthropicTextContent(message: Anthropic.Messages.Message): string {
  return message.content
    .filter((b): b is Anthropic.Messages.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
}

export async function POST(request: Request) {
  if (!(await isAuthenticatedRequest())) {
    return jsonError(401, "UNAUTHORIZED", "ログインが必要です。");
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return jsonError(
      500,
      "INTERNAL_ERROR",
      "API の設定が不完全です。",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "リクエストの形式が正しくありません。");
  }

  if (typeof body !== "object" || body === null) {
    return jsonError(400, "VALIDATION_ERROR", "リクエストが正しくありません。");
  }

  const rec = body as Record<string, unknown>;
  const text = rec.text;
  const toneId = rec.toneId;

  if (typeof text !== "string" || text.trim().length === 0) {
    return jsonError(400, "VALIDATION_ERROR", "本文を入力してください。");
  }

  if (!isToneId(toneId)) {
    return jsonError(400, "VALIDATION_ERROR", "トーンの指定が正しくありません。");
  }

  const tone = getToneById(toneId);
  if (!tone) {
    return jsonError(400, "VALIDATION_ERROR", "トーンの指定が正しくありません。");
  }

  const userContent = `【適用するトーンの指示】
${tone.instruction}

【ユーザーが入力したメール本文】
${text}`;

  const model = process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL;

  const client = new Anthropic({ apiKey });

  try {
    const message = await client.messages.create({
      model,
      max_tokens: 8192,
      system: SYSTEM,
      messages: [{ role: "user", content: userContent }],
    });

    const raw = anthropicTextContent(message);
    const parsed = parseConvertJson(raw);
    if (!parsed) {
      return jsonError(
        502,
        "PARSE_ERROR",
        "変換結果の読み取りに失敗しました。もう一度お試しください。",
      );
    }

    return jsonOk(parsed);
  } catch (e) {
    const err = e as { status?: number; message?: string };
    const status = typeof err.status === "number" ? err.status : undefined;
    if (status === 429 || (status !== undefined && status >= 500)) {
      return jsonError(
        503,
        "UPSTREAM_ERROR",
        "変換サービスが混み合っているか、一時的に利用できません。しばらくしてから再度お試しください。",
      );
    }
    if (status === 401 || status === 403) {
      return jsonError(
        502,
        "UPSTREAM_ERROR",
        "変換サービスの認証に失敗しました。設定を確認してください。",
      );
    }
    return jsonError(
      502,
      "UPSTREAM_ERROR",
      "変換に失敗しました。しばらくしてから再度お試しください。",
    );
  }
}
