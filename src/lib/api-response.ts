import { NextResponse } from "next/server";

export type ApiErrorCode =
  | "UNAUTHORIZED"
  | "VALIDATION_ERROR"
  | "UPSTREAM_ERROR"
  | "PARSE_ERROR"
  | "INVALID_PASSWORD"
  | "INTERNAL_ERROR";

export type ConvertSuccess = {
  subject: string;
  body: string;
};

export function jsonError(
  status: number,
  code: ApiErrorCode,
  message: string,
) {
  return NextResponse.json(
    { error: { code, message } },
    { status },
  );
}

export function jsonOk<T>(data: T, init?: number) {
  return NextResponse.json(data, { status: init ?? 200 });
}
