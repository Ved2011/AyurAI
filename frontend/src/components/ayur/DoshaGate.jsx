import { Link } from "react-router-dom";
import { LockKeyhole, Sparkles } from "lucide-react";

export function getStoredDosha() {
  try {
    const sources = ["ayurai_analysis", "ayurai_user"]
      .map((key) => { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; } })
      .filter(Boolean);
    for (const source of sources) {
      const candidates = [source, source.analysis, source.profile, source.result];
      for (const candidate of candidates) {
        const value = String(candidate?.dosha || candidate?.dominant_dosha || candidate?.dosha_name || "").toLowerCase();
        const match = ["vata", "pitta", "kapha"].find((d) => value.includes(d));
        if (match) return match;
      }
    }
    return null;
  } catch { return null; }
}

export default function DoshaGate({ children, dosha }) {
  if (dosha) return children;
  return (
    <div className="max-w-xl mx-auto mt-16 p-8 md:p-10 rounded-3xl bg-white border-2 border-[#2F6B43]/30 shadow-lg text-center">
      <span className="mx-auto w-14 h-14 rounded-2xl bg-[#2F6B43]/10 text-[#2F6B43] flex items-center justify-center">
        <LockKeyhole className="w-6 h-6" />
      </span>
      <h2 className="font-display text-3xl text-[#142019] mt-5">Complete your dosha analysis first</h2>
      <p className="text-sm text-[#3F5046] mt-3 leading-relaxed">
        These recommendations are personalized to your constitution. Take the AyurAI analysis so we only show guidance relevant to you.
      </p>
      <Link to="/analyze" className="inline-flex items-center gap-2 mt-6 px-5 py-3 rounded-xl bg-[#2F6B43] text-white text-sm font-bold">
        <Sparkles className="w-4 h-4" /> Start dosha analysis
      </Link>
    </div>
  );
}
