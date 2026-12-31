const STATUS_MESSAGES: Record<number, string> = {
  400: "Please check the information you submitted and try again.",
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "The requested resource could not be found.",
  408: "The request timed out. Please try again.",
  409: "This action conflicts with the current state. Please refresh and try again.",
  422: "Please check the information you submitted and try again.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "Something went wrong on the server. Please try again later.",
  502: "The server is temporarily unavailable. Please try again later.",
  503: "The service is temporarily unavailable. Please try again later.",
  504: "The server took too long to respond. Please try again later.",
};

const GENERIC_NETWORK_ERROR =
  "Unable to reach the server. Please check your connection and try again.";

export function isNetworkError(error: unknown): boolean {
  return (
    error instanceof TypeError &&
    /fetch|network|failed to fetch|load failed/i.test(error.message)
  );
}

export function getFriendlyErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (isNetworkError(error)) {
    return GENERIC_NETWORK_ERROR;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }

  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }

  return fallback;
}

export function getStatusMessage(status: number, fallback?: string): string {
  if (fallback && fallback.trim()) return fallback.trim();
  return (
    STATUS_MESSAGES[status] ||
    "Something went wrong. Please try again."
  );
}

export async function parseJsonSafely<T>(
  response: Response
): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function sanitizeApiMessage(
  message: unknown,
  status: number
): string {
  if (typeof message === "string" && message.trim()) {
    const trimmed = message.trim();
    // Never surface raw stack traces or internal exception details.
    if (
      !/at\s+\S+\s+\(|node_modules|MongoServerError|CastError|stack/i.test(
        trimmed
      )
    ) {
      return trimmed;
    }
  }

  return getStatusMessage(status);
}
