import React, { useState } from "react";
import { 
  BookOpen, 
  Calendar, 
  MapPin, 
  Layers,
  Heart
} from "lucide-react";
import ActiveForm from "./components/ActiveForm";
import { PROGRAM_INFO } from "./types";

export default function App() {
  const [recentName, setRecentName] = useState<string>("");

  const handleSurveySuccess = (namaPeserta: string) => {
    setRecentName(namaPeserta);
  };

  return (
    <div className="min-h-screen bg-gradient-mesh font-sans text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900" id="app-root-container">
      
      {/* PROFESSIONAL SECTOR TOP NAV-BANNER */}
      <header className="bg-white border-b border-slate-200 py-4 px-6 sticky top-0 z-40" id="app-navigation-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 flex items-center justify-center relative group">
              <svg viewBox="0 0 100 100" className="w-12 h-12 drop-shadow-md animate-bounce-slow" xmlns="http://www.w3.org/2000/svg">
                {/* Back Wing */}
                <g fill="rgba(224, 242, 254, 0.7)" stroke="#0284c7" strokeWidth="1.5">
                  <ellipse cx="62" cy="38" rx="12" ry="20" transform="rotate(25 62 38)" />
                  <ellipse cx="68" cy="48" rx="7" ry="12" transform="rotate(15 68 48)" />
                </g>
                {/* Front Wing with glowing gradient effect */}
                <g fill="rgba(186, 230, 253, 0.9)" stroke="#0369a1" strokeWidth="1.8">
                  <ellipse cx="38" cy="35" rx="14" ry="24" transform="rotate(-30 38 35)" />
                  <ellipse cx="30" cy="48" rx="8" ry="15" transform="rotate(-20 30 48)" />
                </g>
                {/* Tail / Stinger */}
                <path d="M 50 82 L 46 72 L 54 72 Z" fill="#1e293b" stroke="#1e293b" strokeWidth="1" strokeLinejoin="round" />
                {/* Body egg shape */}
                <ellipse cx="50" cy="58" rx="16" ry="20" fill="#fbbf24" stroke="#1e293b" strokeWidth="2.5" />
                {/* Stripes (black curved paths) */}
                <path d="M 37 50 Q 50 56 63 50" fill="none" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M 34 58 Q 50 65 66 58" fill="none" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M 37 66 Q 50 72 63 66" fill="none" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round" />
                {/* Eyes & Cheeks */}
                <circle cx="44" cy="50" r="2.5" fill="#1e293b" />
                <circle cx="56" cy="50" r="2.5" fill="#1e293b" />
                {/* Cute small rosy cheeks */}
                <circle cx="40" cy="52" r="2" fill="#f43f5e" opacity="0.7" />
                <circle cx="60" cy="52" r="2" fill="#f43f5e" opacity="0.7" />
                {/* Happy Smile */}
                <path d="M 48 53 Q 50 56 52 53" fill="none" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
                {/* Antennae */}
                <path d="M 46 40 Q 42 30 36 32" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                <circle cx="36" cy="32" r="2.5" fill="#fbbf24" stroke="#1e293b" strokeWidth="1.2" />
                <path d="M 54 40 Q 58 30 64 32" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                <circle cx="64" cy="32" r="2.5" fill="#fbbf24" stroke="#1e293b" strokeWidth="1.2" />
              </svg>
            </div>
            <div>
              <h1 className="font-display font-bold text-base sm:text-lg text-slate-900 leading-tight">
                Sistem Penilaian Kursus & Penjanaan Sijil
              </h1>
              <p className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest leading-none mt-0.5">
                Unit LDP · SM Lok Yuk KK (CF)
              </p>
            </div>
          </div>

        </div>
      </header>

      {/* PRIMARY APPLICATION CONTENT SECTION */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8" id="primary-main-content">
        
        {/* Course Event Banner Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-premium relative overflow-hidden text-center sm:text-left" id="event-highlight-banner">
          {/* Subtle design accents */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-blue-500/5 rounded-full blur-2xl pointer-events-none"></div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-100 uppercase tracking-wide">
              <BookOpen className="w-3.5 h-3.5" />
              Sijil Rasmi Unit LDP
            </div>

            <h2 className="font-display font-extrabold text-xl sm:text-2xl lg:text-3xl text-slate-900 leading-tight">
              {PROGRAM_INFO.namaKursus}
            </h2>
          </div>
        </div>

        {/* Tab content rendering */}
        <div className="transition-all duration-300">
          <ActiveForm onSuccess={handleSurveySuccess} />
        </div>

      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-100 py-8 px-6 mt-16 text-center text-xs text-slate-400 space-y-2" id="app-footer">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            &copy; 2026 <strong>SM Lok Yuk Kota Kinabalu (CF)</strong>. Semua Hak Cipta Terpelihara.
          </div>
          <div className="flex items-center gap-1 font-medium text-slate-500">
            <span>Sistem LDP & Jana Sijil dijana dengan penuh dedikasi</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" />
            <span>untuk Pendidik Bangsa</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
