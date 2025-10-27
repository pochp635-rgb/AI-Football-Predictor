"use client";
import React, { useMemo } from "react";

type CompetitionDropdownProps = {
  value: string;
  onChange: (v: string) => void;
  id?: string;
};

const COMPETITION_GROUPS: Record<string, string[]> = {
  "Domestic Leagues": [
    "Premier League","La Liga","Serie A","Bundesliga","Ligue 1",
    "Eredivisie","Primeira Liga","Süper Lig","Jupiler Pro League",
    "Scottish Premiership","Swiss Super League","Austrian Bundesliga"
  ],
  "Continental Clubs": [
    "UEFA Champions League","UEFA Europa League","UEFA Europa Conference League"
  ],
  Cups: [
    "FA Cup","EFL Cup","Copa del Rey","Coppa Italia","DFB-Pokal",
    "Coupe de France","KNVB Cup","Taça de Portugal"
  ],
  "International": [
    "FIFA World Cup","UEFA Euro","Copa América","AFCON","AFC Asian Cup","CONCACAF Gold Cup"
  ],
};

export default function CompetitionDropdown({ value, onChange, id }: CompetitionDropdownProps) {
  const flatComps = useMemo(() => Object.values(COMPETITION_GROUPS).flat(), []);
  const hasCustom = value && !flatComps.includes(value);

  return (
    <select
      id={id}
      className="input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {!value && <option value="" disabled>-- Select Competition --</option>}

      {hasCustom && (
        <optgroup label="Custom">
          <option value={value}>{value}</option>
        </optgroup>
      )}

      {Object.entries(COMPETITION_GROUPS).map(([group, comps]) => (
        <optgroup key={group} label={group}>
          {comps.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}