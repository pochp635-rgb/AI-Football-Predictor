"use client";
import { useEffect, useState } from "react";

export type Lang = "en" | "km" | "vi";

const labels: Record<Lang, Record<string, string>> = {
  en: {
    title: "AI Football Predictor",
    subtitle: "Analyze and predict outcomes for upcoming matches",
    teamA: "Team A",
    teamB: "Team B",
    competition: "Competition (optional)",
    date: "Match date",
    predict: "Predict",
    history: "Prediction History",
    clear: "Clear history",
    model: "Model",
    temperature: "Temperature",
    chartType: "Chart",
    chartBar: "Bar",
    chartPie: "Pie",
  },
  km: {
    title: "កម្មវិធីព្យាករបាល់ទាត់ AI",
    subtitle: "វិភាគ និងព្យាករលទ្ធផលសម្រាប់ប្រកួតខាងមុខ",
    teamA: "ក្រុម A",
    teamB: "ក្រុម B",
    competition: "លីហ្គ/ការប្រកួត (ជាជម្រើស)",
    date: "កាលបរិច្ឆេទប្រកួត",
    predict: "ព្យាករ",
    history: "ប្រវត្តិនៃការព្យាករ",
    clear: "សម្អាតប្រវត្តិ",
    model: "ម៉ូឌែល",
    temperature: "សីតុណ្ហភាព",
    chartType: "គំនូសតាង",
    chartBar: "បារ",
    chartPie: "ប៊ាយ",
  },
  vi: {
    title: "Dự đoán bóng đá AI",
    subtitle: "Phân tích và dự đoán kết quả cho các trận sắp tới",
    teamA: "Đội A",
    teamB: "Đội B",
    competition: "Giải đấu (tuỳ chọn)",
    date: "Ngày thi đấu",
    predict: "Dự đoán",
    history: "Lịch sử dự đoán",
    clear: "Xoá lịch sử",
    model: "Mô hình",
    temperature: "Nhiệt độ",
    chartType: "Biểu đồ",
    chartBar: "Cột",
    chartPie: "Tròn",
  },
};

export default function LanguageSelector({ onChange }: { onChange: (lang: Lang) => void }) {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("lang") as Lang | null;
    if (saved) {
      setLang(saved);
      onChange(saved);
    }
  }, [onChange]);

  const update = (value: Lang) => {
    setLang(value);
    localStorage.setItem("lang", value);
    onChange(value);
  };

  return (
    <select aria-label="Language" value={lang} onChange={(e) => update(e.target.value as Lang)} className="input max-w-xs">
      <option value="en">English</option>
      <option value="km">Khmer</option>
      <option value="vi">Tiếng Việt</option>
    </select>
  );
}

export { labels };