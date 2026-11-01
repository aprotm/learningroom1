import { NextResponse } from "next/server";

export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiMeta {
  timestamp: string;
  requestId?: string;
  version?: string;
  [key: string]: unknown;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiErrorDetail | string;
  meta?: ApiMeta;
}

export const HTTP_CACHE_HEADERS = {
  NO_STORE: "private, no-cache, no-store, must-revalidate",
  REVALIDATE_SHORT: "public, max-age=60, stale-while-revalidate=300",
  PUBLIC_STATIC: "public, max-age=3600, immutable",
} as const;

/**
 * Creates a raw standardized success payload object
 */
export function createSuccessEnvelope<T>(data: T, meta?: Partial<ApiMeta>): ApiResponse<T> {
  return {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta,
    },
  };
}

/**
 * Creates a raw standardized error payload object
 */
export function createErrorEnvelope(
  message: string,
  code: string = "INTERNAL_ERROR",
  details?: unknown,
  meta?: Partial<ApiMeta>
): ApiResponse<never> {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
    meta: {
      timestamp: new Date().toISOString(),
      ...meta,
    },
  };
}

/**
 * Returns a standardized NextResponse with success payload and optional headers
 */
export function successResponse<T>(
  data: T,
  init?: ResponseInit,
  meta?: Partial<ApiMeta>
): NextResponse<ApiResponse<T>> {
  const envelope = createSuccessEnvelope(data, meta);
  return NextResponse.json(envelope, init);
}

/**
 * Returns a standardized NextResponse with error payload, HTTP status code and optional headers
 */
export function errorResponse(
  message: string,
  status: number = 400,
  code: string = "BAD_REQUEST",
  details?: unknown,
  init?: ResponseInit,
  meta?: Partial<ApiMeta>
): NextResponse<ApiResponse<never>> {
  const envelope = createErrorEnvelope(message, code, details, meta);
  return NextResponse.json(envelope, {
    status,
    ...init,
  });
}
