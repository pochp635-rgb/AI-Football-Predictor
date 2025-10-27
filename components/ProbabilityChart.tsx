"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function ProbabilityChart({
  teamA,
  teamB,
  probabilities,
}: {
  teamA: string;
  teamB: string;
  probabilities: { teamAWin: number; draw: number; teamBWin: number };
}) {
  const data = [
    { name: `${teamA} Win`, value: probabilities.teamAWin, color: "#22c55e" },
    { name: "Draw", value: probabilities.draw, color: "#f59e0b" },
    { name: `${teamB} Win`, value: probabilities.teamBWin, color: "#ef4444" },
  ];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="name" tick={{ fill: "currentColor" }} />
          <YAxis tick={{ fill: "currentColor" }} />
          <Tooltip contentStyle={{ background: "#111827", color: "#fff", borderRadius: 8 }} cursor={{ fill: "#11182722" }} />
          <Bar dataKey="value">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}