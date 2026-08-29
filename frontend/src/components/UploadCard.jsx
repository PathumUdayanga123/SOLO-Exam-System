import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, RefreshCw, Loader2 } from 'lucide-react';

export default function UploadCard({ onUploadSuccess, onReset, isAnalyzing }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, success, error
  const [errorMsg, setErrorMsg] = useState('');
  
  const fileInputRef = useRef(null);
  const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateAndUpload = async (selectedFile) => {
    if (!selectedFile) return;

    // Validate type
    if (selectedFile.type !== "application/pdf" && !selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setUploadStatus('error');
      setErrorMsg("Only PDF document files are supported.");
      return;
    }

    // Validate size
    if (selectedFile.size > MAX_FILE_SIZE) {
      setUploadStatus('error');
      setErrorMsg("File size exceeds 15MB limit.");
      return;
    }

    setFile(selectedFile);
    setUploadStatus('uploading');
    setUploadProgress(25);
    setErrorMsg('');

    performUpload(selectedFile);
  };

  const performUpload = async (fileObj) => {
    const formData = new FormData();
    formData.append("file", fileObj);

    try {
      setUploadProgress(50);
      const response = await fetch("/api/upload-pdf", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Upload failed. Please check server connection.");
      }

      setUploadProgress(100);
      const result = await response.json();
      setUploadStatus('success');
      onUploadSuccess({
        filename: result.filename,
        file_path: result.file_path
      });
    } catch (err) {
      setUploadStatus('error');
      setErrorMsg(err.message || "Failed to upload file to backend server.");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndUpload(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndUpload(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const resetCard = () => {
    setFile(null);
    setUploadProgress(0);
    setUploadStatus('idle');
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = "";
    onReset();
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl pointer-events-none"></div>
      
      <h3 className="font-display font-semibold text-lg text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
        <Upload className="h-5 w-5 text-indigo-600" />
        Exam Paper Source
      </h3>

      {uploadStatus === 'idle' && (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={triggerFileInput}
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
            dragActive
              ? 'border-indigo-400 bg-indigo-50/50 scale-[0.99]'
              : 'border-slate-300 hover:border-indigo-400 bg-slate-50 hover:bg-slate-50/80'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleChange}
            className="hidden"
          />
          <div className="h-12 w-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:text-indigo-700 mb-4 transition-colors">
            <Upload className="h-6 w-6" />
          </div>
          <p className="font-display font-medium text-slate-700 text-sm mb-1 text-center">
            Drag & drop examination PDF here
          </p>
          <p className="text-slate-500 text-xs text-center">
            or click to browse local files (Max size: 15MB)
          </p>
        </div>
      )}

      {uploadStatus === 'uploading' && (
        <div className="border border-slate-200 rounded-xl p-8 bg-slate-50 flex flex-col items-center justify-center text-center">
          <Loader2 className="h-10 w-10 text-indigo-500 animate-spin mb-3" />
          <p className="text-sm font-medium text-slate-700 mb-2">Uploading exam paper...</p>
          <div className="w-full bg-slate-200 rounded-full h-2 max-w-xs overflow-hidden">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-blue-500 h-2 transition-all duration-300" 
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <span className="text-[10px] text-slate-500 mt-2 font-mono">Transferring file to analysis engine...</span>
        </div>
      )}

      {uploadStatus === 'success' && file && (
        <div className="border border-emerald-200 rounded-xl p-5 bg-emerald-50 flex flex-col">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-white border border-emerald-200 rounded-lg shadow-sm">
              <FileText className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate" title={file.name}>{file.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{formatBytes(file.size)}</p>
              <div className="flex items-center gap-1.5 mt-2 text-emerald-600 text-xs font-semibold">
                <CheckCircle className="h-4.5 w-4.5" />
                Uploaded & Ready
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={resetCard}
              disabled={isAnalyzing}
              className="flex-1 py-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-slate-800 border border-slate-300 hover:border-slate-400 bg-white rounded disabled:opacity-50 transition-colors shadow-sm"
            >
              Upload Another PDF
            </button>
          </div>
        </div>
      )}

      {uploadStatus === 'error' && (
        <div className="border border-rose-200 rounded-xl p-5 bg-rose-50 flex flex-col items-center">
          <AlertTriangle className="h-10 w-10 text-rose-500 mb-3" />
          <p className="text-sm font-semibold text-rose-700 mb-1 text-center">Upload Issue</p>
          <p className="text-xs text-rose-600 text-center mb-6 leading-relaxed px-4">{errorMsg}</p>
          
          <button
            onClick={resetCard}
            className="w-full max-w-xs py-2 px-3 text-xs font-semibold uppercase tracking-wider text-white bg-rose-500 hover:bg-rose-600 rounded shadow-sm transition-colors"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
