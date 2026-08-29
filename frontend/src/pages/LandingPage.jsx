import React from 'react';
import { Link } from 'react-router-dom';
import { Brain, FileSpreadsheet, BarChart3, HelpCircle, Layers, ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';

export default function LandingPage() {
  const soloLevels = [
    {
      level: "Prestructural",
      short: "Disconnected Info",
      desc: "Questions that prompt simple answers without understanding, or containing unrelated concepts. Often represents a failure to understand the question structure.",
      color: "border-rose-200 bg-rose-50 text-rose-600"
    },
    {
      level: "Unistructural",
      short: "Single Aspect",
      desc: "Questions requiring recall of a single fact, definition, or a simple procedure. Focuses on identifying one relevant variable or term.",
      color: "border-amber-200 bg-amber-50 text-amber-600"
    },
    {
      level: "Multistructural",
      short: "Several Aspects",
      desc: "Questions prompting students to list, describe, or execute multiple independent parts of a subject without linking them structurally.",
      color: "border-sky-200 bg-sky-50 text-sky-600"
    },
    {
      level: "Relational",
      short: "Integrated System",
      desc: "Questions requiring students to compare, contrast, analyze, or explain how multiple components coordinate together to form a system.",
      color: "border-emerald-200 bg-emerald-50 text-emerald-600"
    },
    {
      level: "Extended Abstract",
      short: "Generalization",
      desc: "High-order questions requiring students to theorize, formulate general hypotheses, design systems, or reflect on principles beyond the immediate topic.",
      color: "border-violet-200 bg-violet-50 text-violet-600"
    }
  ];

  return (
    <div className="relative overflow-hidden min-h-screen flex flex-col items-center bg-slate-50">
      {/* Background Animated Tech Nodes */}
      <div className="absolute top-12 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-float pointer-events-none"></div>
      <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-3xl animate-float pointer-events-none" style={{ animationDelay: '2s' }}></div>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 pt-16 pb-12 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-mono mb-6 uppercase tracking-wider animate-pulse">
          <Layers className="h-3.5 w-3.5" />
          Undergraduate Research Initiative
        </div>
        
        <h1 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-slate-800 tracking-tight leading-none mb-6">
          Automatic <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 bg-clip-text text-transparent">SOLO Taxonomy</span> <br className="hidden sm:inline" />
          Classification & XAI System
        </h1>
        
        <p className="max-w-2xl mx-auto text-slate-600 text-sm sm:text-base md:text-lg mb-8 leading-relaxed font-light">
          An explainable artificial intelligence (XAI) framework built to automatically evaluate the cognitive depth of university examination papers based on the Structure of Observed Learning Outcomes (SOLO).
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold uppercase tracking-wider text-xs rounded shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all duration-300 flex items-center justify-center gap-2"
          >
            Analyze Exam Paper
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Overview/Introduction Section */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10 border-t border-slate-200 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-800 leading-tight">
              Bridging cognitive evaluation and machine learning interpretability.
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed font-light">
              Designing university examination papers requires balancing cognitive complexity to evaluate students fairly. The SOLO Taxonomy defines five levels of understanding. This system uses natural language processing (NLP) to segment questions, classify their SOLO level, and explain the AI's decision.
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="h-5 w-5 text-indigo-500 shrink-0" />
                <span>Extract questions and marks directly from uploaded exam PDF files.</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="h-5 w-5 text-indigo-500 shrink-0" />
                <span>Evaluate cognitive complexity using active learning verbs.</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="h-5 w-5 text-indigo-500 shrink-0" />
                <span>Provide semantic token highlighting and Explainable AI explanations.</span>
              </div>
            </div>
          </div>

          {/* Feature Grid Mockup */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="h-10 w-10 bg-indigo-50 border border-indigo-100 rounded flex items-center justify-center text-indigo-600">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <h4 className="font-display font-semibold text-sm text-slate-800">PDF Text Extraction</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                PyMuPDF-driven text parsing splits sections and numbers to isolate examination questions.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="h-10 w-10 bg-violet-50 border border-violet-100 rounded flex items-center justify-center text-violet-600">
                <Brain className="h-5 w-5" />
              </div>
              <h4 className="font-display font-semibold text-sm text-slate-800">SOLO Classification</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Applies NLP models to match syntactic complexity with cognitive milestones.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="h-10 w-10 bg-emerald-50 border border-emerald-100 rounded flex items-center justify-center text-emerald-600">
                <HelpCircle className="h-5 w-5" />
              </div>
              <h4 className="font-display font-semibold text-sm text-slate-800">Explainable AI (XAI)</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Highlights key semantic nodes and active verbs that explain classification results.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="h-10 w-10 bg-sky-50 border border-sky-100 rounded flex items-center justify-center text-sky-600">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h4 className="font-display font-semibold text-sm text-slate-800">Interactive Analytics</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Dynamic charts visualize paper-wide cognitive balances to assist curriculum reviews.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SOLO Explanation Cards */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10 border-t border-slate-200 bg-slate-50">
        <div className="text-center mb-10">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-800">
            Structure of Observed Learning Outcomes
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm mt-2 max-w-xl mx-auto font-light">
            Review the five levels of the SOLO Taxonomy implemented inside our classifier system, spanning surface-level to deep conceptual learning.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {soloLevels.map((lvl, index) => (
            <div key={index} className={`border rounded-xl p-5 flex flex-col justify-between space-y-4 ${lvl.color} shadow-sm bg-white`}>
              <div>
                <span className="font-mono text-[9px] uppercase tracking-wider block opacity-75">
                  Level {index + 1}
                </span>
                <h4 className="font-display font-bold text-sm mt-1 mb-2 text-slate-800">
                  {lvl.level}
                </h4>
                <p className="text-slate-600 text-xs leading-relaxed font-light">
                  {lvl.desc}
                </p>
              </div>
              <div className={`flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider ${lvl.color.split(' ')[2]}`}>
                <span>{lvl.short}</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
