/**
 * Normalized API / UI error shape for toasts and callers.
 * Every failed API path should map to this schema when surfacing to the user.
 */
export type AppErrorCode =
  | "credit"
  | "auth"
  | "validation"
  | "network"
  | "server"
  | "unknown";

export interface AppApiError {
  success: false;
  /** User-visible message (prefer server text when available). */
  message: string;
  code: AppErrorCode;
  /** True when the server rejected the call due to credits / billing. */
  isCreditError: boolean;
  /** HTTP status from the failing response, when known. */
  httpStatus?: number;
}

const CREDIT_MESSAGE_RE =
  /insufficient\s+credits?|not\s+enough\s+credits?|low\s+credits?|no\s+credits?|(?:out\s+of|ran\s+out\s+of)\s+credits?|credit[s]?\s+(?:balance|limit|required|exhausted|depleted)|(?:need|requires?)\s+(?:more\s+)?credits?/i;

function messageImpliesCreditError(message: string): boolean {
  return CREDIT_MESSAGE_RE.test(message);
}

function inferCode(
  message: string,
  httpStatus: number | undefined,
  isCreditError: boolean
): AppErrorCode {
  if (isCreditError) return "credit";
  const m = message.toLowerCase();
  if (m.includes("token") || m === "token_error" || httpStatus === 401) return "auth";
  if (
    m.includes("network") ||
    m.includes("fetch") ||
    m.includes("failed to fetch")
  )
    return "network";
  if (httpStatus !== undefined && httpStatus >= 400 && httpStatus < 500)
    return "validation";
  if (httpStatus !== undefined && httpStatus >= 500) return "server";
  return "unknown";
}

/**
 * Build a consistent error object from a UI/API message and optional HTTP status.
 * Call this for any `success: false` result before showing a toast or returning to UI logic.
 */
export function toAppApiError(
  message: string,
  httpStatus?: number
): AppApiError {
  const trimmed = typeof message === "string" ? message.trim() : "";
  const text = trimmed || "Something went wrong";

  const statusCredit =
    httpStatus === 402 ||
    (httpStatus === 403 && messageImpliesCreditError(text)) ||
    (httpStatus === 400 && messageImpliesCreditError(text));

  const isCreditError = statusCredit || messageImpliesCreditError(text);

  return {
    success: false,
    message: text,
    code: inferCode(text, httpStatus, isCreditError),
    isCreditError,
    ...(httpStatus !== undefined ? { httpStatus } : {}),
  };
}

export const IN_APP_TOAST_EVENT = "picsart-in-app-toast" as const;

export type InAppToastDetail = {
  variant: "success" | "error";
  message: string;
  error?: AppApiError;
};

export function emitInAppToast(detail: InAppToastDetail): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(IN_APP_TOAST_EVENT, { detail })
  );
}
