import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, GraduationCap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-slate-50 border-t border-slate-200 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-slate-500 text-sm">
          {/* Logo & Description */}
          <div className="flex flex-col space-y-3">
            <div className="flex items-center space-x-2 text-slate-800">
              <Layers className="h-5 w-5 text-indigo-600" />
              <span className="font-display font-semibold text-base tracking-wide">
                SOLO Taxonomy System
              </span>
            </div>
            <p className="text-xs leading-relaxed">
              Undergraduate Research Project utilizing advanced NLP algorithms to classify examination questions and evaluate cognitive depth via Explainable AI.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col space-y-2 md:items-center">
            <span className="font-semibold text-slate-800 text-xs uppercase tracking-wider">
              Project Navigation
            </span>
            <div className="flex flex-col space-y-1.5 md:items-center text-xs">
              <Link to="/" className="hover:text-indigo-600 transition-colors">Home</Link>
              <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">Dashboard</Link>
            </div>
          </div>

          {/* Research Affiliation */}
          <div className="flex flex-col space-y-3">
            <div className="flex items-center space-x-2 text-slate-800">
              <GraduationCap className="h-5 w-5 text-indigo-600" />
              <span className="font-semibold text-xs uppercase tracking-wider">
                Academic Affiliation
              </span>
            </div>
            <p className="text-xs leading-relaxed">
              Faculty of Computing & Information Technology<br />
              University Examination Analytics Laboratory<br />
              © {new Date().getFullYear()} Undergraduate Research Group.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 mt-8 pt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <span>All rights reserved. Designed for academic review & AI validation.</span>
          <div className="flex space-x-4 mt-2 sm:mt-0">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
