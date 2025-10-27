"use client";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

export default function ProbabilityPie({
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
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={100} label>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ background: "#111827", color: "#fff", borderRadius: 8 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}