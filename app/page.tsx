"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import ResultCard from "@/components/ResultCard";
import ProbabilityChart from "@/components/ProbabilityChart";
import LanguageSelector, { labels, Lang } from "@/components/LanguageSelector";
import TeamDropdown from "@/components/TeamDropdown";
import CompetitionDropdown from "@/components/CompetitionDropdown";
import "./globals.css";
 import { FiCalendar, FiFlag, FiPlay, FiUsers, FiSettings, FiDownload } from "react-icons/fi";

type Prediction = {
  teamA: string;
  teamB: string;
  competition?: string;
  date: string;
  result: {
    predictedScore: { teamA: number; teamB: number };
    winner: string;
    probabilities: { teamAWin: number; draw: number; teamBWin: number };
    explanation: string;
    lastFiveMatches: {
      teamA: { opponent: string; result: "W" | "D" | "L"; score: string }[];
      teamB: { opponent: string; result: "W" | "D" | "L"; score: string }[];
    };
  } | null;
};

export default function Page() {
  const [teamA, setTeamA] = useState("Real Madrid");
  const [teamB, setTeamB] = useState("Barcelona");
  const [competition, setCompetition] = useState("La Liga");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [history, setHistory] = useState<Prediction[]>([]);
  const [lang, setLang] = useState<Lang>("en");
  const [model, setModel] = useState("gpt-4o-mini");
  const [temperature, setTemperature] = useState(0.7);
  const [chartType, setChartType] = useState<"bar"|"pie">("bar");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"result"|"history">("result");

  const t = useMemo(() => labels[lang], [lang]);

  // Ensure document language reflects selection for font switching (Khmer support)
  useEffect(() => {
    try { document.documentElement.lang = lang; } catch {}
  }, [lang]);

  useEffect(() => {
    const stored = localStorage.getItem("prediction-history");
    if (stored) setHistory(JSON.parse(stored));
  }, []);

  // Load persisted settings
  useEffect(() => {
    try {
      const s = localStorage.getItem("predictor-settings");
      if (s) {
        const parsed = JSON.parse(s);
        if (typeof parsed.model === "string") setModel(parsed.model);
        if (typeof parsed.temperature === "number") setTemperature(parsed.temperature);
        if (parsed.chartType === "bar" || parsed.chartType === "pie") setChartType(parsed.chartType);
      }
    } catch {}
  }, []);

  // Persist settings on change
  useEffect(() => {
    const payload = { model, temperature, chartType };
    try { localStorage.setItem("predictor-settings", JSON.stringify(payload)); } catch {}
  }, [model, temperature, chartType]);

  const saveHistory = useCallback((entry: Prediction) => {
    const next = [entry, ...history].slice(0, 20);
    setHistory(next);
    localStorage.setItem("prediction-history", JSON.stringify(next));
  }, [history]);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("prediction-history");
  };

  const exportHistory = () => {
    try {
      const blob = new Blob([JSON.stringify(history, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `prediction-history-${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {}
  };

  const predict = async () => {
    setLoading(true);
    setError(null);
    setPrediction(null);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamA, teamB, competition, date, model, temperature })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Prediction failed");
      const result = data;
      const entry: Prediction = { teamA, teamB, competition, date, result };
      setPrediction(entry);
      saveHistory(entry);
    } catch (e: any) {
      setError(e.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const canPredict = teamA.trim().length > 0 && teamB.trim().length > 0 && date.trim().length > 0;

  return (
    <main className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{t.title}</h1>
          <p className="text-gray-600 dark:text-gray-400">{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSelector onChange={setLang} />
          <ThemeToggle />
        </div>
      </div>

      {/* Form */}
      <div className="card space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label flex items-center gap-2"><FiUsers /> {t.teamA}</label>
            <TeamDropdown value={teamA} onChange={setTeamA} id="teamA" />
            {!teamA.trim() && <p className="text-xs text-red-600 mt-1">Please select Team A</p>}
          </div>
          <div>
            <label className="label flex items-center gap-2"><FiUsers /> {t.teamB}</label>
            <TeamDropdown value={teamB} onChange={setTeamB} id="teamB" />
            {!teamB.trim() && <p className="text-xs text-red-600 mt-1">Please select Team B</p>}
          </div>
          <div>
            <label className="label flex items-center gap-2"><FiFlag /> {t.competition}</label>
            <CompetitionDropdown value={competition} onChange={setCompetition} id="competition" />
          </div>
          <div>
            <label className="label flex items-center gap-2"><FiCalendar /> {t.date}</label>
            <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            {!date.trim() && <p className="text-xs text-red-600 mt-1">Please select a date</p>}
          </div>
        </div>
        {/* Team suggestions moved to TeamDropdown component */}
        {/* Competition suggestions moved to CompetitionDropdown component */}
         <div className="mt-4">
           <button type="button" className="btn-primary text-sm flex items-center gap-2" onClick={() => setAdvancedOpen(!advancedOpen)}>
             <FiSettings /> {advancedOpen ? "Hide Advanced Options" : "Show Advanced Options"}
           </button>
           {advancedOpen && (
             <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
               <div>
                 <label className="label">{t.model}</label>
                 <select className="input" value={model} onChange={(e) => setModel(e.target.value)}>
                   <option value="gpt-4o-mini">GPT-4o mini (fast)</option>
                   <option value="gpt-4o">GPT-4o (accurate)</option>
                   <option value="o3-mini">o3-mini (reasoning)</option>
                 </select>
               </div>
               <div>
                 <label className="label">{t.temperature}</label>
                 <input type="range" min={0} max={1} step={0.05} value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} className="w-full" />
                 <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{temperature.toFixed(2)}</div>
               </div>
               <div>
                 <label className="label">{t.chartType}</label>
                 <select className="input" value={chartType} onChange={(e) => setChartType(e.target.value as any)}>
                   <option value="bar">{t.chartBar}</option>
                   <option value="pie">{t.chartPie}</option>
                 </select>
               </div>
             </div>
           )}
         </div>
        <div className="mt-2 flex items-center gap-3">
          <button onClick={predict} disabled={!canPredict || loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
            <FiPlay /> {t.predict}
          </button>
          {loading && (
            <div className="w-full">
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-5/6"></div>
                <div className="h-32 bg-gray-200 dark:bg-gray-800 rounded"></div>
              </div>
            </div>
          )}
          {error && <p className="text-red-600 dark:text-red-400">{error}</p>}
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="flex items-center gap-3 border-b border-gray-200 dark:border-gray-800">
          <button className={`px-3 py-2 ${activeTab === "result" ? "border-b-2 border-blue-500 font-semibold" : "text-gray-600"}`} onClick={() => setActiveTab("result")}>Result</button>
          <button className={`px-3 py-2 ${activeTab === "history" ? "border-b-2 border-blue-500 font-semibold" : "text-gray-600"}`} onClick={() => setActiveTab("history")}>History</button>
        </div>
        <div className="pt-3">
          {activeTab === "result" ? (
            prediction?.result ? (
              <ResultCard teamA={teamA} teamB={teamB} result={prediction.result} chartType={chartType} />
            ) : (
              <p className="text-gray-600 dark:text-gray-400">Make a prediction to see results here.</p>
            )
          ) : (
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">{t.history}</h3>
                <div className="flex items-center gap-2">
                  <button onClick={exportHistory} className="btn-primary text-sm">Export</button>
                  <button onClick={clearHistory} className="btn-primary text-sm">{t.clear}</button>
                </div>
              </div>
              {history.length === 0 ? (
                <p className="text-gray-600 dark:text-gray-400 mt-2">No predictions yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-gray-200 dark:divide-gray-800">
                  {history.map((h, i) => (
                    <li key={i} className="py-2 flex items-center justify-between">
                      <span className="font-medium">{h.teamA} vs {h.teamB} — {h.competition || ""} — {h.date}</span>
                      {h.result && (
                        <span className="text-sm">{h.result.winner} ({h.result.predictedScore.teamA}-{h.result.predictedScore.teamB})</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <p className="text-center text-sm text-gray-500 dark:text-gray-500">Gwann.dev</p>
    </main>
  );
}