"use client";
import { useState } from "react";
import ProbabilityChart from "./ProbabilityChart";
import ProbabilityPie from "./ProbabilityPie";
import { FiClipboard } from "react-icons/fi";

export default function ResultCard({
  teamA,
  teamB,
  result,
  chartType = "bar",
}: {
  teamA: string;
  teamB: string;
  result: {
    predictedScore: { teamA: number; teamB: number };
    winner: string;
    probabilities: { teamAWin: number; draw: number; teamBWin: number };
    explanation: string;
    lastFiveMatches: {
      teamA: { opponent: string; result: "W" | "D" | "L"; score: string }[];
      teamB: { opponent: string; result: "W" | "D" | "L"; score: string }[];
    };
  };
  chartType?: "bar" | "pie";
}) {
  const [copied, setCopied] = useState(false);
  const scoreline = `${result.predictedScore.teamA} - ${result.predictedScore.teamB}`;

  const copyJson = async () => {
    try {
      const payload = { teamA, teamB, result };
      await navigator.clipboard?.writeText(JSON.stringify(payload, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold">Predicted Winner</h3>
          <p className="text-2xl">{result.winner}</p>
        </div>
        <div className="text-right">
          <h3 className="text-xl font-semibold">Scoreline</h3>
          <p className="text-2xl">{scoreline}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={copyJson} className="btn-primary text-sm flex items-center gap-2"><FiClipboard /> Copy Result JSON</button>
        {copied && <span className="text-xs text-green-600">Copied!</span>}
      </div>

      {chartType === "bar" ? (
        <ProbabilityChart teamA={teamA} teamB={teamB} probabilities={result.probabilities} />
      ) : (
        <ProbabilityPie teamA={teamA} teamB={teamB} probabilities={result.probabilities} />
      )}

      <div>
        <h4 className="text-lg font-semibold">AI reasoning</h4>
        <p className="text-gray-700 dark:text-gray-300">{result.explanation}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <h4 className="text-lg font-semibold">Last 5 matches — {teamA}</h4>
          <ul className="mt-2 space-y-2">
            {result.lastFiveMatches.teamA.map((m, i) => (
              <li key={i} className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-2">
                <span className="font-medium">vs {m.opponent}</span>
                <span className="text-sm">{m.result} ({m.score})</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-lg font-semibold">Last 5 matches — {teamB}</h4>
          <ul className="mt-2 space-y-2">
            {result.lastFiveMatches.teamB.map((m, i) => (
              <li key={i} className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-2">
                <span className="font-medium">vs {m.opponent}</span>
                <span className="text-sm">{m.result} ({m.score})</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}