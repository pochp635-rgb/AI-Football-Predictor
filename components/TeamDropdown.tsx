"use client";
import React, { useMemo } from "react";

type TeamDropdownProps = {
  value: string;
  onChange: (v: string) => void;
  id?: string;
};

const TEAM_GROUPS: Record<string, string[]> = {
  England: [
    "Arsenal","Chelsea","Manchester City","Liverpool","Tottenham","Manchester United","Newcastle United","Aston Villa","West Ham United","Brighton","Brentford","Crystal Palace","Everton","Fulham","Leeds United","Leicester City","Southampton","Wolverhampton"
  ],
  Spain: [
    "Real Madrid","Barcelona","Atletico Madrid","Sevilla","Real Sociedad","Villarreal","Valencia","Athletic Bilbao","Betis","Osasuna","Getafe","Celta Vigo","Espanyol"
  ],
  Italy: [
    "Juventus","Inter","AC Milan","Napoli","Roma","Lazio","Atalanta","Fiorentina","Torino","Udinese","Sassuolo","Bologna"
  ],
  Germany: [
    "Bayern Munich","Borussia Dortmund","RB Leipzig","Bayer Leverkusen","Union Berlin","Eintracht Frankfurt","Freiburg","Hoffenheim","Wolfsburg","Monchengladbach","Stuttgart","Werder Bremen","Augsburg","Mainz"
  ],
  France: [
    "PSG","Marseille","Lyon","Monaco","Lille","Rennes","Nice","Nantes","Montpellier","Toulouse","Reims","Strasbourg"
  ],
  Netherlands: ["Ajax","PSV","Feyenoord","AZ Alkmaar"],
  Portugal: ["Benfica","Porto","Sporting CP","Braga"],
  Turkey: ["Galatasaray","Fenerbahce","Besiktas","Trabzonspor"],
  Belgium: ["Club Brugge","Anderlecht","Genk"],
  Scotland: ["Celtic","Rangers"],
  Switzerland: ["Young Boys","Basel"],
  Austria: ["Salzburg","Rapid Wien"],
  "National Teams": [
    "Brazil","Argentina","France","Germany","Spain","Italy","England","Portugal","Netherlands","Belgium","Croatia","Japan","South Korea"
  ],
};

export default function TeamDropdown({ value, onChange, id }: TeamDropdownProps) {
  const flatTeams = useMemo(() => Object.values(TEAM_GROUPS).flat(), []);
  const hasCustom = value && !flatTeams.includes(value);

  return (
    <select
      id={id}
      className="input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {/* Placeholder when no value is set */}
      {!value && <option value="" disabled>-- Select Team --</option>}

      {/* Custom value support so previously typed names still render */}
      {hasCustom && (
        <optgroup label="Custom">
          <option value={value}>{value}</option>
        </optgroup>
      )}

      {Object.entries(TEAM_GROUPS).map(([group, teams]) => (
        <optgroup key={group} label={group}>
          {teams.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}