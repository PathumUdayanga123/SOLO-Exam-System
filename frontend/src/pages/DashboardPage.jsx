import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import UploadCard from '../components/UploadCard';
import PDFPreviewPanel from '../components/PDFPreviewPanel';
import QuestionCard from '../components/QuestionCard';
import PieChartSection from '../components/PieChartSection';
import BarChartSection from '../components/BarChartSection';
import LoadingSpinner, { SkeletonQuestionList, SkeletonChart } from '../components/LoadingSpinner';
import { Layers, FileText, BrainCircuit, BarChart3, AlertCircle, RefreshCw, Sparkles, Database } from 'lucide-react';

const SOLO_LEVELS = [
  'Prestructural',
  'Unistructural',
  'Multistructural',
  'Relational',
  'Extended Abstract'
];

export default function DashboardPage() {
  // File and pipeline states
  const [fileDetails, setFileDetails] = useState(null); // { filename, file_path }
  const [isUploaded, setIsUploaded] = useState(false);
  const [pipelineStep, setPipelineStep] = useState('upload'); // upload, extracted, analyzed
  
  // Loader states
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  
  // Data states
  const [questions, setQuestions] = useState([]);
  const [paperSummary, setPaperSummary] = useState(null);
  const [analyticsScope, setAnalyticsScope] = useState('current'); // 'current' | 'global'
  
  // Global database analytics states
  const [dbAnalytics, setDbAnalytics] = useState({
    total_papers: 0,
    total_questions: 0,
    dominant_level: 'N/A',
    average_confidence: 0.0,
    distribution: SOLO_LEVELS.map(name => ({ name, value: 0, percentage: 0 }))
  });

  // Notification toast state
  const [toast, setToast] = useState(null); // { type: 'success'|'error', text: '' }

  // Load global database analytics on start
  useEffect(() => {
    fetchGlobalAnalytics();
  }, []);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchGlobalAnalytics = async () => {
    try {
      const response = await axios.get('/api/analytics');
      setDbAnalytics(response.data);
    } catch (err) {
      console.error("Error pulling database analytics:", err);
      showToast('error', "Could not pull database statistics.");
    }
  };

  const handleUploadSuccess = async (data) => {
    setFileDetails(data);
    setIsUploaded(true);
    showToast('success', "Exam PDF successfully uploaded!");
    
    // Automatically trigger question extraction
    handleExtractQuestions(data.file_path);
  };

  const handleExtractQuestions = async (path) => {
    setIsLoading(true);
    setLoadingMsg("Extracting question strings from PDF layout (with OCR if scanned)...");
    try {
      const response = await axios.post('/api/extract-questions', { file_path: path });
      setQuestions(response.data.questions || []);
      setPipelineStep('extracted');
      setAnalyticsScope('current');
      showToast('success', `Extracted ${response.data.total_extracted} real questions!`);
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.detail || "Failed to extract questions from the PDF.";
      showToast('error', msg);
      setQuestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzePaper = async () => {
    if (questions.length === 0 || !fileDetails) return;

    setIsLoading(true);
    setLoadingMsg("Analyzing cognitive SOLO Taxonomy levels & generating XAI attributions...");
    try {
      const payload = {
        filename: fileDetails.filename,
        file_path: fileDetails.file_path,
        questions: questions
      };
      
      const response = await axios.post('/api/analyze-paper', payload);
      setPaperSummary(response.data);
      setQuestions(response.data.questions || []);
      setPipelineStep('analyzed');
      setAnalyticsScope('current');
      showToast('success', "SOLO taxonomy analysis complete! Logged in database.");
      
      // Refresh global stats
      fetchGlobalAnalytics();
    } catch (err) {
      console.error(err);
      showToast('error', "AI model analysis failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFileDetails(null);
    setIsUploaded(false);
    setQuestions([]);
    setPaperSummary(null);
    setPipelineStep('upload');
  };

  // Compute Current Paper Statistics dynamically from questions array
  const currentPaperAnalytics = useMemo(() => {
    const total_q = questions.length;
    if (total_q === 0) {
      return {
        total_questions: 0,
        average_confidence: 0.0,
        dominant_level: 'N/A',
        distribution: SOLO_LEVELS.map(name => ({ name, value: 0, percentage: 0 }))
      };
    }

    // Counts per level
    const counts = {
      'Prestructural': 0,
      'Unistructural': 0,
      'Multistructural': 0,
      'Relational': 0,
      'Extended Abstract': 0
    };

    let totalConfidence = 0;
    let analyzedCount = 0;

    questions.forEach(q => {
      if (q.solo_level && counts.hasOwnProperty(q.solo_level)) {
        counts[q.solo_level] += 1;
      }
      if (typeof q.confidence === 'number') {
        totalConfidence += q.confidence;
        analyzedCount += 1;
      }
    });

    const avgConf = analyzedCount > 0 ? Number((totalConfidence / analyzedCount).toFixed(2)) : 0.0;

    // Find dominant level
    let maxCount = -1;
    let dominant = 'N/A';
    Object.entries(counts).forEach(([level, count]) => {
      if (count > maxCount && count > 0) {
        maxCount = count;
        dominant = level;
      }
    });

    // Compute distribution with accurate percentages summing to 100%
    const distribution = SOLO_LEVELS.map(level => {
      const val = counts[level] || 0;
      const pct = analyzedCount > 0 ? Number(((val / analyzedCount) * 100).toFixed(1)) : 0.0;
      return {
        name: level,
        value: val,
        percentage: pct
      };
    });

    return {
      total_questions: total_q,
      average_confidence: avgConf,
      dominant_level: dominant,
      distribution
    };
  }, [questions]);

  // Determine active analytics to show based on scope toggle
  const isCurrentScope = analyticsScope === 'current' && questions.length > 0;
  const activeStats = isCurrentScope ? currentPaperAnalytics : dbAnalytics;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col relative bg-slate-50">
      
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg transition-all duration-300 font-mono text-xs uppercase tracking-wide bg-white ${
          toast.type === 'success'
            ? 'border-l-4 border-l-emerald-500 border-slate-200 text-emerald-600'
            : 'border-l-4 border-l-rose-500 border-slate-200 text-rose-600'
        }`}>
          <AlertCircle className="h-4.5 w-4.5" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-4 mb-8">
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-800">System Dashboard</h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5 font-light">
            Upload exam papers, examine question extracts, and verify cognitive classifications.
          </p>
        </div>
        
        {/* Subtitle count indicator */}
        <div className="mt-4 md:mt-0 flex items-center gap-4 text-xs font-mono">
          <div className="bg-white border border-slate-200 shadow-sm px-3 py-1.5 rounded flex items-center gap-1.5 text-slate-600">
            <FileText className="h-4 w-4 text-indigo-500" />
            <span>Database Papers: {dbAnalytics.total_papers}</span>
          </div>
          <button 
            onClick={fetchGlobalAnalytics} 
            title="Refresh database statistics"
            className="p-2 bg-white border border-slate-200 shadow-sm rounded hover:bg-slate-50 text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* 1. LEFT COLUMN - Upload and Preview (lg:col-span-3) */}
        <div className="lg:col-span-3 flex flex-col">
          <UploadCard 
            onUploadSuccess={handleUploadSuccess} 
            onReset={handleReset}
            isAnalyzing={isLoading}
          />
          
          <PDFPreviewPanel 
            filename={fileDetails?.filename}
            isUploaded={isUploaded}
          />
        </div>

        {/* 2. CENTER COLUMN - Question list (lg:col-span-5) */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm relative min-h-[500px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
                <h3 className="font-display font-semibold text-sm text-slate-800 flex items-center gap-2">
                  <BrainCircuit className="h-4 w-4 text-indigo-600 animate-pulse" />
                  Extracted Questions & Classifications
                </h3>
                {questions.length > 0 && (
                  <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100">
                    {questions.length} {questions.length === 1 ? 'Question' : 'Questions'}
                  </span>
                )}
              </div>

              {isLoading && loadingMsg.includes("Extracting") ? (
                <SkeletonQuestionList count={3} />
              ) : pipelineStep === 'upload' ? (
                <div className="flex flex-col items-center justify-center text-slate-500 py-24 text-center">
                  <FileText className="h-12 w-12 text-slate-300 mb-3" />
                  <p className="text-sm font-display font-medium text-slate-600">Waiting for Document Upload</p>
                  <p className="text-xs text-slate-500 max-w-xs mt-1 leading-relaxed">
                    Once an examination PDF is uploaded on the left panel, the extracted questions will segment here.
                  </p>
                </div>
              ) : questions.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-slate-500 py-24 text-center">
                  <AlertCircle className="h-12 w-12 text-amber-400 mb-3" />
                  <p className="text-sm font-display font-medium text-slate-700">No Questions Extracted</p>
                  <p className="text-xs text-slate-500 max-w-xs mt-1 leading-relaxed">
                    The document could not be parsed into exam questions. Please ensure the PDF is an examination paper.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">
                  {questions.map((q, idx) => (
                    <QuestionCard key={idx} question={q} />
                  ))}
                </div>
              )}
            </div>

            {/* Stage Actions */}
            {pipelineStep === 'extracted' && questions.length > 0 && !isLoading && (
              <div className="mt-6 pt-4 border-t border-slate-100">
                <button
                  onClick={handleAnalyzePaper}
                  className="w-full py-3 px-4 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 text-white font-bold uppercase tracking-wider text-xs rounded shadow-md shadow-indigo-500/20 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Sparkles className="h-4 w-4" />
                  Classify SOLO Taxonomy Levels ({questions.length} Questions)
                </button>
              </div>
            )}

            {isLoading && loadingMsg.includes("Analyzing") && (
              <div className="py-12 border-t border-slate-100">
                <LoadingSpinner message={loadingMsg} />
              </div>
            )}

            {pipelineStep === 'analyzed' && !isLoading && (
              <div className="mt-6 pt-4 border-t border-slate-100 flex gap-2">
                <div className="flex-1 bg-indigo-50 border border-indigo-100 rounded px-4 py-2.5 flex items-center justify-between text-xs font-mono text-indigo-700">
                  <span>Paper Avg Confidence:</span>
                  <span className="font-bold">{activeStats.average_confidence}%</span>
                </div>
                <button
                  onClick={handleReset}
                  className="py-2.5 px-4 bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider rounded transition-colors shadow-sm"
                >
                  Clear Analysis
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3. RIGHT COLUMN - Analytics reports (lg:col-span-4) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Scope Switcher Tabs */}
          <div className="bg-white border border-slate-200 rounded-xl p-2 shadow-sm flex items-center gap-1">
            <button
              onClick={() => setAnalyticsScope('current')}
              disabled={questions.length === 0}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                isCurrentScope
                  ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Current Paper {questions.length > 0 ? `(${questions.length})` : ''}</span>
            </button>
            <button
              onClick={() => setAnalyticsScope('global')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                !isCurrentScope
                  ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              <span>All Database ({dbAnalytics.total_questions})</span>
            </button>
          </div>

          {/* Statistics summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col items-center justify-center text-center shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">
                {isCurrentScope ? 'Paper Qs' : 'Total Qs'}
              </span>
              <span className="text-xl sm:text-2xl font-black text-slate-800 mt-1">
                {activeStats.total_questions}
              </span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col items-center justify-center text-center shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Avg Conf.</span>
              <span className="text-xl sm:text-2xl font-black text-indigo-600 mt-1">
                {activeStats.average_confidence}%
              </span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col items-center justify-center text-center shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Dominant</span>
              <span className="text-xs font-bold text-sky-600 mt-2 truncate w-full" title={activeStats.dominant_level}>
                {activeStats.dominant_level.split(' ')[0]}
              </span>
            </div>
          </div>

          {/* Pie Chart Panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
              <h3 className="font-display font-semibold text-sm text-slate-800 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-indigo-500" />
                Taxonomy Level Ratio
              </h3>
              <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                {isCurrentScope ? 'Current Paper' : 'Global'}
              </span>
            </div>
            {isLoading && pipelineStep === 'extracted' ? (
              <SkeletonChart />
            ) : (
              <PieChartSection data={activeStats.distribution} />
            )}
          </div>

          {/* Bar Chart Panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
              <h3 className="font-display font-semibold text-sm text-slate-800 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-sky-500" />
                Distribution Frequency
              </h3>
              <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                {isCurrentScope ? 'Current Paper' : 'Global'}
              </span>
            </div>
            {isLoading && pipelineStep === 'extracted' ? (
              <SkeletonChart />
            ) : (
              <BarChartSection data={activeStats.distribution} />
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
