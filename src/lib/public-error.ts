export class PublicError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
    this.name = "PublicError";
  }
}

export function publicErrorResponse(error: unknown, fallbackStatus = 500) {
  if (error instanceof PublicError) {
    return { error: error.message, status: error.status };
  }
  console.error("Unhandled API error:", error);
  return { error: "Something went wrong. Please try again.", status: fallbackStatus };
}
