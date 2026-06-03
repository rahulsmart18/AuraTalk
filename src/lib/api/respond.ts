import { ZodError, type ZodType } from "zod";

/** Thrown by route logic to return a controlled, client-safe error. */
export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status = 400, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function jsonOk<T>(data: T, status = 200): Response {
  return Response.json(data as object, { status });
}

export function jsonError(message: string, status = 400, code?: string): Response {
  return Response.json({ error: message, ...(code ? { code } : {}) }, { status });
}

type RouteContext = { params: Promise<Record<string, string | string[]>> };

/**
 * Wrap a route handler so that thrown errors become consistent, sanitized JSON
 * responses. Validation and ApiError details are surfaced; everything else is
 * logged server-side and returned as a generic 500 to avoid leaking internals.
 */
export function withErrorHandling(
  handler: (req: Request, ctx: RouteContext) => Promise<Response>,
) {
  return async (req: Request, ctx: RouteContext): Promise<Response> => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof ZodError) {
        return jsonError(
          err.issues[0]?.message ?? "Invalid request",
          400,
          "validation_error",
        );
      }
      if (err instanceof ApiError) {
        return jsonError(err.message, err.status, err.code);
      }
      console.error("[api] Unhandled error:", err);
      return jsonError("Something went wrong. Please try again.", 500);
    }
  };
}

/** Parse + validate a JSON request body, throwing ApiError on malformed JSON. */
export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new ApiError("Request body must be valid JSON", 400);
  }
  return schema.parse(raw);
}
