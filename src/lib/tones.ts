export type ToneId =
  | "polite"
  | "concise"
  | "apology"
  | "request"
  | "report";

export type ToneDefinition = {
  id: ToneId;
  label: string;
  description: string;
  instruction: string;
};

/** 丁寧・簡潔・謝罪・依頼・報告 — toneId 検証の唯一のソース */
export const TONES: readonly ToneDefinition[] = [
  {
    id: "polite",
    label: "丁寧",
    description: "相手を立て、柔らかく敬意のあるビジネスメールの文体にします。",
    instruction:
      "丁寧で敬意のあるビジネスメールの文体に整える。堅すぎず、相手との距離感はビジネス標準とする。",
  },
  {
    id: "concise",
    label: "簡潔",
    description: "冗長さを削り、要点が伝わる短い文にまとめます。",
    instruction:
      "冗長な表現を削り、要点が一目で分かる簡潔なビジネスメールの文体にする。必要最小限の文量にする。",
  },
  {
    id: "apology",
    label: "謝罪",
    description: "不手際や迷惑をお詫びする場面向けの、誠実なトーンにします。",
    instruction:
      "謝罪・お詫びのニュアンスが伝わるビジネスメールの文体にする。責任の所在と改善姿勢が感じられる表現にする（ただし事実を捏造しない）。",
  },
  {
    id: "request",
    label: "依頼",
    description: "依頼事項が明確で、了承を得やすい書き方にします。",
    instruction:
      "依頼内容が明確で、相手が対応しやすいビジネスメールの文体にする。期限や希望があれば自然に含める（元文にないものは追加しない）。",
  },
  {
    id: "report",
    label: "報告",
    description: "上司や関係者への進捗・結果報告に適したトーンにします。",
    instruction:
      "報告・連絡向けのビジネスメールの文体にする。事実関係が整理され、読み手が状況を把握しやすい表現にする。",
  },
] as const;

const TONE_IDS = new Set<string>(TONES.map((t) => t.id));

export function isToneId(value: unknown): value is ToneId {
  return typeof value === "string" && TONE_IDS.has(value);
}

export function getToneById(id: ToneId): ToneDefinition | undefined {
  return TONES.find((t) => t.id === id);
}
