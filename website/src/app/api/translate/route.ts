import { NextRequest, NextResponse } from "next/server";

const FASTAPI_URL = process.env.FASTAPI_URL || "http://127.0.0.1:8000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json(
        { error: "Please provide Sanskrit text to translate." },
        { status: 400 }
      );
    }

    const response = await fetch(`${FASTAPI_URL}/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.trim() }),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: errData.detail || "Translation backend returned an error." },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        { error: "Translation request timed out. The model may be loading." },
        { status: 504 }
      );
    }
    return NextResponse.json(
      {
        error:
          "Could not connect to the translation backend. Make sure the FastAPI server is running on " +
          FASTAPI_URL,
      },
      { status: 502 }
    );
  }
}
