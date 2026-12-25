import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import Hero from "@/components/ayur/Hero";
import DoshaForm from "@/components/ayur/DoshaForm";
import PrakritiQuiz from "@/components/ayur/PrakritiQuiz";
import ResultsCard from "@/components/ayur/ResultsCard";
import AboutAyurveda from "@/components/ayur/AboutAyurveda";
import History from "@/components/ayur/History";
import Disclaimer from "@/components/ayur/Disclaimer";
import { apiUrl } from "@/lib/api";
import Sidebar from "@/components/layout/Sidebar";
import AuthModal from "@/components/auth/AuthModal";

export default function AyurAI() {
  const [options, setOptions] = useState({ symptoms: [], lifestyles: [] });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [mode, setMode] = useState("quick"); // 'quick' | 'quiz'
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const resultsRef = useRef(null);
  const formRef = useRef(null);

  const loadOptions = async () => {
    try {
      const { data } = await axios.get(apiUrl("/options"));
      setOptions(data);
    } catch (e) {
      console.error("options error", e);
    }
  };

  const loadHistory = async () => {
    try {
      const { data } = await axios.get(apiUrl("/history"));
      setHistory(data);
    } catch (e) {
      console.error("history error", e);
    }
  };

  useEffect(() => {
    loadOptions();
    loadHistory();
    const saved = localStorage.getItem("ayurai_user");
    if (saved) { try { setUser(JSON.parse(saved)); } catch (e) {} }
  }, []);

  const logout = () => {
    localStorage.removeItem("ayurai_token");
    localStorage.removeItem("ayurai_user");
    setUser(null);
  };

  const handleAnalyze = async (formData) => {
    setLoading(true);
    try {
      const { data } = await axios.post(apiUrl("/analyze"), formData);
      setResult(data);
      localStorage.setItem("ayurai_analysis", JSON.stringify({ ...data, saved_at: Date.now() }));
      loadHistory();
      toast.success(`Your dominant dosha: ${data.dosha_name}`);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    } catch (e) {
      const msg = e?.response?.data?.detail || "Analysis failed";
      toast.error(typeof msg === "string" ? msg : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    toast.message("Form reset");
  };

  const handleQuizResult = (data) => {
    setResult(data);
    localStorage.setItem("ayurai_analysis", JSON.stringify({ ...data, saved_at: Date.now() }));
    loadHistory();
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  };

  const handleDeleteHistory = async (id) => {
    try {
      await axios.delete(apiUrl(`/history/${id}`));
      setHistory((h) => h.filter((x) => x.id !== id));
      toast.success("Record deleted");
    } catch (e) {
      toast.error("Could not delete record");
    }
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div data-testid="ayurai-page" className="flex min-h-screen bg-[#F8F5EF]">
      <Sidebar user={user} onOpenAuth={() => setAuthOpen(true)} onLogout={logout} />

      <main className="flex-1 overflow-y-auto relative">
        <Hero onStart={scrollToForm} />

        <section id="analyzer" ref={formRef} className="max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="text-sm uppercase tracking-[0.22em] text-[#5C6B61]">Step 01 — Your constitution</span>
            <h2 className="font-display text-4xl md:text-5xl mt-3 leading-tight">
              Discover the dosha at play<br/>within you today.
            </h2>
            <p className="mt-4 text-[#5C6B61] text-base md:text-lg max-w-xl">
              {mode === "quick"
                ? "Answer three short questions for a quick read — or switch to the full 20-question Prakriti quiz for a deeper analysis."
                : "Twenty classical questions adapted from Ayurvedic Prakriti assessment. Answer honestly — there are no right answers, only your unique nature."}
            </p>
          </div>

          {/* Mode switcher */}
          <div
            data-testid="mode-switcher"
            className="mt-10 inline-flex p-1 rounded-full bg-[#ECEDE8] border border-[#E2E4DF]"
          >
            <button
              type="button"
              data-testid="mode-quick"
              onClick={() => { setMode("quick"); setResult(null); }}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                mode === "quick" ? "bg-white text-[#2C362F] shadow-sm" : "text-[#5C6B61] hover:text-[#2C362F]"
              }`}
            >
              Quick read · 3 Q
            </button>
            <button
              type="button"
              data-testid="mode-quiz"
              onClick={() => { setMode("quiz"); setResult(null); }}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                mode === "quiz" ? "bg-white text-[#2C362F] shadow-sm" : "text-[#5C6B61] hover:text-[#2C362F]"
              }`}
            >
              Full Prakriti quiz · 20 Q
            </button>
          </div>

          {mode === "quick" ? (
            <DoshaForm options={options} loading={loading} onAnalyze={handleAnalyze} onReset={handleReset} />
          ) : (
            <PrakritiQuiz onResult={handleQuizResult} />
          )}

          <div ref={resultsRef} className="mt-16">
            {result && <ResultsCard result={result} />}
          </div>
        </section>

        <AboutAyurveda />
        <History items={history} onDelete={handleDeleteHistory} />
        <Disclaimer />
      </main>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} onAuthSuccess={(u) => setUser(u)} />
    </div>
  );
}
