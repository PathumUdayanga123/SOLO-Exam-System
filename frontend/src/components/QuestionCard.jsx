import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Brain, HelpCircle, Key, Percent } from 'lucide-react';

export default function QuestionCard({ question }) {
  const [expanded, setExpanded] = useState(false);
  const { question_number, question_text, solo_level, confidence, xai_explanation, keywords, marks } = question;

  // Level specific color mapping
  const levelStyles = {
    'Prestructural': {
      bg: 'bg-rose-50 border-rose-200 text-rose-600',
      fill: 'bg-rose-500',
      badge: 'border-rose-300'
    },
    'Unistructural': {
      bg: 'bg-amber-50 border-amber-200 text-amber-600',
      fill: 'bg-amber-500',
      badge: 'border-amber-300'
    },
    'Multistructural': {
      bg: 'bg-sky-50 border-sky-200 text-sky-600',
      fill: 'bg-sky-500',
      badge: 'border-sky-300'
    },
    'Relational': {
      bg: 'bg-emerald-50 border-emerald-200 text-emerald-600',
      fill: 'bg-emerald-500',
      badge: 'border-emerald-300'
    },
    'Extended Abstract': {
      bg: 'bg-violet-50 border-violet-200 text-violet-600',
      fill: 'bg-violet-500',
      badge: 'border-violet-300'
    }
  };

  const currentStyle = levelStyles[solo_level] || {
    bg: 'bg-slate-50 border-slate-200 text-slate-600',
    fill: 'bg-slate-500',
    badge: 'border-slate-300'
  };

  // Function to highlight keywords in the question text
  const renderHighlightedText = (text, keywordStr) => {
    if (!keywordStr) return text;
    
    // Split keywords by comma and remove spaces
    const list = keywordStr.split(',')
      .map(k => k.trim())
      .filter(k => k.length > 2); // Only highlight words length > 2

    if (list.length === 0) return text;

    // Create regex matching any of these keywords (case insensitive)
    const regex = new RegExp(`\\b(${list.join('|')})\\b`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) => {
      const isMatch = list.some(k => k.toLowerCase() === part.toLowerCase());
      return isMatch ? (
        <span key={index} className="px-1 py-0.5 rounded text-indigo-700 bg-indigo-50 border border-indigo-200 font-semibold shadow-sm">
          {part}
        </span>
      ) : (
        part
      );
    });
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow duration-300 shadow-sm">
      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Left segment - Question info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-slate-500 font-mono flex items-center gap-1.5 uppercase">
              <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
              {question_number || "Question"}
            </span>
            {marks && marks !== "N/A" && (
              <span className="text-[10px] px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 rounded font-mono">
                {marks}
              </span>
            )}
          </div>
          <p className="text-sm md:text-base text-slate-800 font-medium leading-relaxed">
            {renderHighlightedText(question_text, keywords)}
          </p>
        </div>

        {/* Right segment - Badge & Confidence */}
        <div className="flex flex-col md:items-end gap-3 min-w-[150px]">
          {/* Badge */}
          <span className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-semibold tracking-wider border ${currentStyle.bg}`}>
            {solo_level}
          </span>

          {/* Confidence bar */}
          <div className="w-full md:w-32">
            <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1 font-mono uppercase">
              <span>Confidence</span>
              <span className="font-semibold text-slate-700">{confidence}%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div 
                className={`${currentStyle.fill} h-1.5 rounded-full`}
                style={{ width: `${confidence}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Accordion toggle bar */}
      <button 
        onClick={() => setExpanded(!expanded)}
        className="w-full bg-slate-50 hover:bg-slate-100 border-t border-slate-200 py-2.5 px-5 flex items-center justify-between text-xs text-slate-600 hover:text-slate-900 transition-colors"
      >
        <span className="flex items-center gap-1.5 font-medium font-mono uppercase tracking-wider text-[10px]">
          <Brain className="h-4 w-4 text-indigo-500" />
          Explainable AI (XAI) Insight
        </span>
        {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {/* Collapse Details Panel */}
      {expanded && (
        <div className="bg-slate-50 border-t border-slate-200 p-5 space-y-4 text-xs md:text-sm animate-fadeIn">
          <div>
            <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1 font-semibold">
              Cognitive Classification Explanation
            </span>
            <p className="text-slate-700 leading-relaxed font-light">
              {xai_explanation}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 mt-3 pt-3">
            {keywords && (
              <div>
                <span className="flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1.5 font-semibold">
                  <Key className="h-3.5 w-3.5 text-indigo-400" />
                  Key Cognitive Verbs / Tokens
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {keywords.split(',').map((word, i) => (
                    <span key={i} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-indigo-600 font-mono text-[11px] shadow-sm">
                      {word.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div>
              <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1 font-semibold">
                Academic Interpretation
              </span>
              <p className="text-slate-600 text-xs italic">
                {solo_level === 'Extended Abstract' && "Student is expected to generalize concepts, theorize frameworks, and make evaluations beyond the context."}
                {solo_level === 'Relational' && "Student is expected to explain structures, relate elements together, and apply models to demonstrate interconnected components."}
                {solo_level === 'Multistructural' && "Student is expected to describe independent facets and list characteristics, representing multiple linear aspects."}
                {solo_level === 'Unistructural' && "Student is expected to recall definitions, name terms, or state equations, representing a single linear aspect."}
                {solo_level === 'Prestructural' && "Requires simple transcription or is a non-standard syntax that does not meet cognitive question standards."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
