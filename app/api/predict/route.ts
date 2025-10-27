import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini"; // default model

// Simple in-memory rate limiter per IP
const limitWindowMs = 10 * 60 * 1000; // 10 minutes
const maxRequests = 20;
const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(ip: string) {
  const now = Date.now();
  const bucket = ipBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + limitWindowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing OPENAI_API_KEY" }, { status: 500 });
    }

    // Rate limit
    const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
    if (!rateLimit(ip)) {
      return NextResponse.json({ error: "Rate limit exceeded. Try again later." }, { status: 429 });
    }

    const body = await req.json();
    const { teamA, teamB, competition, date, model, temperature } = body as {
      teamA: string;
      teamB: string;
      competition?: string;
      date: string;
      model?: string;
      temperature?: number;
    };

    if (!teamA || !teamB || !date) {
      return NextResponse.json({ error: "teamA, teamB, and date are required" }, { status: 400 });
    }

    const openai = new OpenAI({ apiKey });

    const useModel = model || MODEL;
    const temp = typeof temperature === "number" ? Math.max(0, Math.min(1, temperature)) : 0.7;

    const system = `You are an analytical football prediction assistant. Provide realistic, well-calibrated probabilities and short explanations (3-5 sentences). If teams are unfamiliar, still provide a best-effort prediction.`;
    const user = `Predict the result of the following football match and respond ONLY with JSON.
Match: ${teamA} vs ${teamB}
Date: ${date}
Context: ${competition || ""}

Return a JSON object with this shape:
{
  "predictedScore": {"teamA": number, "teamB": number},
  "winner": "${teamA}" | "${teamB}" | "Draw",
  "probabilities": {"teamAWin": number, "draw": number, "teamBWin": number},
  "explanation": string,
  "lastFiveMatches": {
    "teamA": Array<{ opponent: string; result: "W" | "D" | "L"; score: string }>,
    "teamB": Array<{ opponent: string; result: "W" | "D" | "L"; score: string }>
  }
}
Ensure probabilities sum to ~100 and all numbers are percentages.`;

    const completion = await openai.chat.completions.create({
      model: useModel,
      temperature: temp,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user }
      ]
    });

    const content = completion.choices?.[0]?.message?.content || "";

    let data: any;
    try {
      const match = content.match(/\{[\s\S]*\}/);
      data = JSON.parse(match ? match[0] : content);
    } catch (e) {
      return NextResponse.json({ error: "Failed to parse AI response", raw: content }, { status: 502 });
    }

    const probabilities = data?.probabilities || { teamAWin: 33, draw: 34, teamBWin: 33 };
    const total = (probabilities.teamAWin || 0) + (probabilities.draw || 0) + (probabilities.teamBWin || 0);
    if (total > 0) {
      const scale = 100 / total;
      probabilities.teamAWin = Math.round((probabilities.teamAWin || 0) * scale);
      probabilities.draw = Math.round((probabilities.draw || 0) * scale);
      probabilities.teamBWin = Math.round((probabilities.teamBWin || 0) * scale);
    }

    const response = {
      predictedScore: data?.predictedScore || { teamA: 1, teamB: 1 },
      winner: data?.winner || "Draw",
      probabilities,
      explanation: data?.explanation || "Balanced match. Outcome could go either way based on recent form and context.",
      lastFiveMatches: data?.lastFiveMatches || {
        teamA: [
          { opponent: "Opp A1", result: "W", score: "2-1" },
          { opponent: "Opp A2", result: "D", score: "1-1" },
          { opponent: "Opp A3", result: "L", score: "0-1" },
          { opponent: "Opp A4", result: "W", score: "3-1" },
          { opponent: "Opp A5", result: "W", score: "2-0" }
        ],
        teamB: [
          { opponent: "Opp B1", result: "L", score: "0-2" },
          { opponent: "Opp B2", result: "W", score: "2-0" },
          { opponent: "Opp B3", result: "D", score: "1-1" },
          { opponent: "Opp B4", result: "W", score: "1-0" },
          { opponent: "Opp B5", result: "L", score: "1-2" }
        ]
      }
    };

    return NextResponse.json(response);
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || "Unknown error" }, { status: 500 });
  }
}