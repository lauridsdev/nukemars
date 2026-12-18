import { NextResponse } from "next/server";
import { DEMO_ANSWER } from "@/lib/demo";

export const maxDuration = 120;

const retrievalUrl = process.env.RETRIEVAL_AGENT_URL ?? "http://127.0.0.1:8000";
// Demo by default: a fixed answer, no LLM. ASK_MODE=live forwards to the retrieval agent.
const live = process.env.ASK_MODE === "live";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON object." }, { status: 400 });
  }

  if (!live) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    return NextResponse.json(DEMO_ANSWER);
  }

  try {
    const upstream = await fetch(`${retrievalUrl.replace(/\/$/, "")}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(115_000),
    });
    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "The retrieval agent is not running. Start it with: python3 retrieval-agent/api/server.py",
      },
      { status: 503 },
    );
  }
}
