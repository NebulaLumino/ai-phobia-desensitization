"use client";
import { useState } from "react";

export default function PhobiaDesensitizationPage() {
  const [phobia, setPhobia] = useState("");
  const [fearLevel, setFearLevel] = useState("7");
  const [hierarchy, setHierarchy] = useState<string | null>(null);
  const [selectedStep, setSelectedStep] = useState<string | null>(null);
  const [selectedSudx, setSelectedSudx] = useState("");
  const [practiceLog, setPracticeLog] = useState<{ step: string; suds: string; note: string }[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateHierarchy = async () => {
    if (!phobia) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generateHierarchy", phobia, fearLevel }),
      });
      const data = await res.json();
      setHierarchy(data.result);
      setResult(data.result);
    } catch {
      setResult("Failed to generate hierarchy.");
    }
    setLoading(false);
  };

  const generateRelaxation = async (step: string, suds: string) => {
    setLoading(true);
    setSelectedStep(step);
    setSelectedSudx(suds);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "relaxationScript", phobia, fearLevel, hierarchyStep: step }),
      });
      const data = await res.json();
      setResult(data.result);
    } catch {
      setResult("Failed to generate script.");
    }
    setLoading(false);
  };

  const logPractice = () => {
    if (selectedStep) {
      setPracticeLog(prev => [...prev, { step: selectedStep, suds: selectedSudx, note: "Practiced" }]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">🌫️</div>
          <h1 className="text-3xl font-bold text-white mb-2">Phobia Desensitization Script Generator</h1>
          <p className="text-gray-400">Graduated exposure hierarchy with guided relaxation scripts</p>
        </div>

        {/* Disclaimer */}
        <div className="bg-indigo-900/30 border border-indigo-700/50 rounded-xl p-4 mb-6">
          <p className="text-indigo-200 text-sm">
            <strong>Note:</strong> Systematic desensitization is an evidence-based treatment for phobias. This tool generates scripts to complement — not replace — professional therapy. For severe phobias, consult a therapist.
          </p>
        </div>

        {/* Phobia Input */}
        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">What is your phobia?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input value={phobia} onChange={e => setPhobia(e.target.value)}
              placeholder="e.g., Heights, spiders, flying, needles, public speaking..."
              className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white placeholder-gray-500" />
            <div className="flex items-center gap-3">
              <label className="text-sm text-gray-400">Current fear level (0-10):</label>
              <input type="number" min="1" max="10" value={fearLevel}
                onChange={e => setFearLevel(e.target.value)}
                className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-3 text-white text-center w-16" />
            </div>
          </div>
          <button onClick={generateHierarchy}
            disabled={loading || !phobia}
            className="mt-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 text-white px-8 py-3 rounded-xl font-medium transition-colors">
            {loading ? "Generating..." : "📊 Generate Exposure Hierarchy"}
          </button>
        </div>

        {/* Hierarchy Display */}
        {hierarchy && (
          <div className="bg-gray-800/60 border border-indigo-500/30 rounded-2xl p-6 mb-6">
            <h3 className="text-white font-semibold mb-4">📊 Your Graded Exposure Hierarchy for {phobia}</h3>
            <div className="text-gray-300 text-sm whitespace-pre-wrap mb-4">{hierarchy}</div>
            <p className="text-indigo-300 text-sm mb-3">Click a step to generate a relaxation script for practicing that level:</p>
            <button onClick={() => generateRelaxation("Step 1-3", "10-30")}
              className="mr-2 mb-2 px-3 py-1.5 bg-indigo-700 hover:bg-indigo-600 text-white rounded-lg text-sm transition-colors">
              Steps 1-3 (Easy)
            </button>
            <button onClick={() => generateRelaxation("Step 4-6", "40-60")}
              className="mr-2 mb-2 px-3 py-1.5 bg-indigo-700 hover:bg-indigo-600 text-white rounded-lg text-sm transition-colors">
              Steps 4-6 (Medium)
            </button>
            <button onClick={() => generateRelaxation("Step 7-10", "70-100")}
              className="mr-2 mb-2 px-3 py-1.5 bg-indigo-700 hover:bg-indigo-600 text-white rounded-lg text-sm transition-colors">
              Steps 7-10 (Hard)
            </button>
          </div>
        )}

        {/* Relaxation Script */}
        {result && selectedStep && (
          <div className="bg-gray-800/80 border border-cyan-500/30 rounded-2xl p-6 mb-6">
            <div className="text-sm text-cyan-400 font-semibold mb-3">🧘 Relaxation Script — {selectedStep}</div>
            <div className="text-gray-200 whitespace-pre-wrap leading-relaxed">{result}</div>
            <button onClick={logPractice}
              className="mt-4 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm transition-colors">
              ✅ Log Practice Session
            </button>
          </div>
        )}

        {/* Practice Log */}
        {practiceLog.length > 0 && (
          <div className="bg-gray-800/40 border border-gray-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-3">📓 Practice Log</h3>
            {practiceLog.map((entry, i) => (
              <div key={i} className="text-gray-300 text-sm border-b border-gray-700 pb-2 mb-2">
                Step: {entry.step} | SUDS: {entry.suds} | ✓ Logged
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
