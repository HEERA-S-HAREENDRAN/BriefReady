
export async function readJsonBody(
  request: Request,
  maxBytes: number
): Promise<
  | { success: true; data: unknown }
  | { success: false; error: string; status: number }
> {
  const contentLength = request.headers.get("content-length");

  if (contentLength && Number(contentLength) > maxBytes) {
    return {
      success: false,
      error: "Request body is too large.",
      status: 413,
    };
  }

  try {
    const body = await request.text();

    if (new TextEncoder().encode(body).byteLength > maxBytes) {
      return {
        success: false,
        error: "Request body is too large.",
        status: 413,
      };
    }

    return {
      success: true,
      data: JSON.parse(body),
    };
  } catch {
    return {
      success: false,
      error: "Invalid JSON format.",
      status: 400,
    };
  }
}
