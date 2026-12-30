import { connection, type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  await connection();
  const message =
    request.nextUrl.searchParams.get("message") ?? "Hello from Next.js API";

  return NextResponse.json(
    {
      method: "GET",
      message,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

export async function POST(request: NextRequest) {
  let body: unknown = null;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  return NextResponse.json(
    {
      method: "POST",
      received: body,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
