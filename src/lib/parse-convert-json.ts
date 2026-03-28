/** Claude 応答から subject/body を取り出す（フェンス付き・前後の余計な文字に耐性） */
export function parseConvertJson(raw: string): { subject: string; body: string } | null {
  const trimmed = raw.trim();
  let jsonStr = trimmed;
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) jsonStr = fence[1]!.trim();
  const first = jsonStr.indexOf("{");
  const last = jsonStr.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) return null;
  jsonStr = jsonStr.slice(first, last + 1);
  try {
    const o = JSON.parse(jsonStr) as unknown;
    if (!o || typeof o !== "object") return null;
    const rec = o as Record<string, unknown>;
    const subject = rec.subject;
    const body = rec.body;
    if (typeof subject !== "string" || typeof body !== "string") return null;
    return { subject, body };
  } catch {
    return null;
  }
}
