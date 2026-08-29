import React, { useState } from 'react';
import { Eye, ChevronLeft, ChevronRight, FileText, ZoomIn, ZoomOut } from 'lucide-react';

export default function PDFPreviewPanel({ filename, isUploaded }) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 4; // Mock pages count

  const pageTexts = [
    "PAGE 1:\nFACULTY OF COMPUTING & INFORMATION TECHNOLOGY\nDEPARTMENT OF SOFTWARE ENGINEERING\nSemester II Final Examinations\nSubject Code: SE-4023 / Cloud Architectures\nTime Allowed: 3 Hours\n\nInstructions to Candidates:\n1. Answer all questions.\n2. Write your answers clearly.\n\nSection A - Theory (40 Marks)\n\nQuestion 1 (10 Marks)\nDefine the primary concepts of Object-Oriented Programming (OOP) including inheritance, polymorphism, encapsulation, and abstraction. Provide standard syntax examples in Python.",
    "PAGE 2:\nSection B - Core Architectures (30 Marks)\n\nQuestion 2 (15 Marks)\nExplain the differences between Relational databases (SQL) and Non-Relational databases (NoSQL) in terms of scalability, schema design, and transactional consistency.\n\nQuestion 3 (15 Marks)\nCompare and contrast the bubble sort algorithm with the quicksort algorithm. Analyze their worst-case and average-case time complexities using Big O notation.",
    "PAGE 3:\nSection C - Cognitive Synthesis & Modeling (30 Marks)\n\nQuestion 4 (20 Marks)\nAnalyze the impact of deep learning on natural language processing tasks. What are the key architectural improvements introduced by the Transformer model compared to Recurrent Neural Networks (RNNs)?",
    "PAGE 4:\nSection D - Engineering Systems Design (40 Marks)\n\nQuestion 5 (40 Marks)\nDesign a highly available and fault-tolerant system architecture for a web application serving 100,000 active users. Discuss the placement of load balancers, caching layers, and database replicas."
  ];

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-xl p-5 shadow-sm relative mt-5 flex flex-col flex-1 min-h-[300px]">
      <h3 className="font-display font-semibold text-sm text-slate-800 mb-3 flex items-center gap-2 border-b border-slate-100 pb-2">
        <Eye className="h-4 w-4 text-indigo-500" />
        Document Preview
      </h3>

      {!isUploaded ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 py-12">
          <FileText className="h-12 w-12 text-slate-200 mb-2 animate-pulse" />
          <p className="text-xs font-mono text-slate-500">No document loaded</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between">
          {/* Mock PDF Sheet */}
          <div className="flex-1 bg-slate-50 border border-slate-200 rounded p-4 font-mono text-[10px] text-slate-600 leading-relaxed overflow-y-auto max-h-56 select-none whitespace-pre-line shadow-inner">
            <div className="w-full text-center border-b border-slate-200 pb-2 mb-2 text-indigo-600 font-semibold tracking-wider flex items-center justify-between">
              <span className="truncate max-w-[150px] text-slate-800">{filename}</span>
              <span>PAGE {currentPage} OF {totalPages}</span>
            </div>
            {pageTexts[currentPage - 1]}
          </div>

          {/* Reader Bar Controls */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
            <div className="flex gap-1.5">
              <button disabled className="p-1.5 rounded bg-white border border-slate-200 text-slate-400 cursor-not-allowed">
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button disabled className="p-1.5 rounded bg-white border border-slate-200 text-slate-400 cursor-not-allowed">
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="p-1.5 rounded bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-indigo-600 disabled:opacity-50 transition-colors shadow-sm"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="text-[10px] text-slate-500 font-mono">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-indigo-600 disabled:opacity-50 transition-colors shadow-sm"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
