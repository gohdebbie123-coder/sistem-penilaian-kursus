import React, { useState, useEffect } from "react";
import { 
  Award, 
  BookOpen, 
  Calendar, 
  ChevronRight, 
  ChevronLeft, 
  User, 
  MapPin, 
  Clock, 
  Send, 
  MessageSquare, 
  AlertCircle, 
  CheckCircle2, 
  Download, 
  RefreshCw, 
  Star,
  FileCheck,
  HelpCircle,
  Sparkles
} from "lucide-react";
import { SURVEY_QUESTIONS, PROGRAM_INFO, SurveyData } from "../types";
import { generateCertificatePDF, SCRIPT_URL, SCHOOL_LOGO, PRINCIPAL_SIGNATURE } from "../utils/pdfGenerator";

interface ActiveFormProps {
  onSuccess: (name: string) => void;
}

export default function ActiveForm({ onSuccess }: ActiveFormProps) {
  // Survey state
  const [namaPenuh, setNamaPenuh] = useState("");
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [komen, setKomen] = useState("");
  
  // Validation and flow state
  const [currentStep, setCurrentStep] = useState(1); // 1: Personal, 2: Ratings 1-4, 3: Ratings 5-8 + comments, 4: Success
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [apiResponseMsg, setApiResponseMsg] = useState("");
  const [apiStatus, setApiStatus] = useState<"idle" | "success" | "error">("idle");

  // Real-time error clearance
  useEffect(() => {
    if (namaPenuh.trim().length >= 3) {
      setFormError("");
    }
  }, [namaPenuh]);

  // Helper rating definition
  const ratingLabels: Record<number, { text: string; bg: string; textCol: string; border: string }> = {
    1: { text: "Sangat Tidak Memuaskan", bg: "bg-rose-50", textCol: "text-rose-700", border: "border-rose-200" },
    2: { text: "Tidak Memuaskan", bg: "bg-orange-50", textCol: "text-orange-700", border: "border-orange-200" },
    3: { text: "Memuaskan", bg: "bg-amber-50", textCol: "text-amber-700", border: "border-amber-200" },
    4: { text: "Baik", bg: "bg-sky-50", textCol: "text-sky-700", border: "border-sky-200" },
    5: { text: "Sangat Baik", bg: "bg-emerald-50", textCol: "text-emerald-700", border: "border-emerald-200" }
  };

  const handleRatingChange = (qId: string, value: number) => {
    setRatings(prev => ({
      ...prev,
      [qId]: value
    }));
    setFormError("");
  };

  const sanitizeInput = (val: string) => {
    // Basic character sanitization against script injection
    return val
      .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "")
      .replace(/<\/?[^>]+(>|$)/g, "")
      .trim();
  };

  const validateStep = (step: number): boolean => {
    setFormError("");

    if (step === 1) {
      const sanitizedName = sanitizeInput(namaPenuh);
      if (!sanitizedName) {
        setFormError("Sila masukkan nama penuh anda.");
        return false;
      }
      if (sanitizedName.length < 3) {
        setFormError("Nama penuh mestilah sekurang-kurangnya 3 aksara.");
        return false;
      }
      return true;
    }

    if (step === 2) {
      // Validate questions 1 to 4
      const step2Questions = SURVEY_QUESTIONS.slice(0, 4);
      for (const q of step2Questions) {
        if (!ratings[q.id]) {
          setFormError(`Sila berikan penilaian bagi Soalan ${q.id.replace("Q", "")}: "${q.text}"`);
          return false;
        }
      }
      return true;
    }

    if (step === 3) {
      // Validate questions 5 to 8
      const step3Questions = SURVEY_QUESTIONS.slice(4, 8);
      for (const q of step3Questions) {
        if (!ratings[q.id]) {
          setFormError(`Sila berikan penilaian bagi Soalan ${q.id.replace("Q", "")}: "${q.text}"`);
          return false;
        }
      }
      return true;
    }

    return true;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
      setTimeout(() => {
        const formContainer = document.getElementById("form-container-panel");
        if (formContainer) {
          formContainer.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 50);
    } else {
      setTimeout(() => {
        const errAlert = document.getElementById("form-error-alert");
        if (errAlert) {
          errAlert.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          const formContainer = document.getElementById("form-container-panel");
          if (formContainer) {
            formContainer.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      }, 50);
    }
  };

  const handlePrevStep = () => {
    setFormError("");
    setCurrentStep(prev => prev - 1);
    setTimeout(() => {
      const formContainer = document.getElementById("form-container-panel");
      if (formContainer) {
        formContainer.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  };

  const handleResetForm = () => {
    setNamaPenuh("");
    setRatings({});
    setKomen("");
    setCurrentStep(1);
    setFormError("");
    setSubmitSuccess(false);
    setIsSubmitting(false);
    setApiStatus("idle");
    setApiResponseMsg("");
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    setIsSubmitting(true);
    setFormError("");

    const payload = {
      namaPenuh: sanitizeInput(namaPenuh).toUpperCase(),
      Q1: ratings["Q1"],
      Q2: ratings["Q2"],
      Q3: ratings["Q3"],
      Q4: ratings["Q4"],
      Q5: ratings["Q5"],
      Q6: ratings["Q6"],
      Q7: ratings["Q7"],
      Q8: ratings["Q8"],
      komen: sanitizeInput(komen)
    };

    const targetUrl = SCRIPT_URL as string;
    const isMock = !targetUrl || targetUrl.includes("PASTE_GOOGLE_APPS_SCRIPT");

    if (isMock) {
      // Offline / Developer mock flow
      setTimeout(() => {
        setIsSubmitting(false);
        setSubmitSuccess(true);
        setApiStatus("success");
        setApiResponseMsg("Mod Demonstrasi: Penilaian berjaya disimulasikan! Sijil anda kini sedia didownload.");
        onSuccess(payload.namaPenuh);
      }, 1500);
    } else {
      // Real endpoint API request flow
      try {
        const response = await fetch(targetUrl, {
          method: "POST",
          mode: "no-cors", // Google App Script requires no-cors for normal post redirects
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        // Since 'no-cors' doesn't return readable response body status, we assume success
        setIsSubmitting(false);
        setSubmitSuccess(true);
        setApiStatus("success");
        setApiResponseMsg(`Data berjaya disimpan ke helaian Google Sheets! Sijil penyertaan untuk ${payload.namaPenuh} sedia untuk dibuka.`);
        onSuccess(payload.namaPenuh);
      } catch (error: any) {
        console.error("Sheets connection failed:", error);
        // Fallback: still let the user download the certificate even if the database sync fails
        setIsSubmitting(false);
        setSubmitSuccess(true);
        setApiStatus("error");
        setApiResponseMsg(`Terdapat ralat sambungan Google Sheets (${error.message || "Network Error"}), tetapi sijil penyertaan anda TETAP disiapkan! Sila klik butang di bawah untuk membuka sijil.`);
        onSuccess(payload.namaPenuh);
      }
    }
  };

  const handleDownloadOnly = () => {
    try {
      generateCertificatePDF(namaPenuh.trim().toUpperCase(), PROGRAM_INFO);
    } catch (e) {
      alert("Gagal menjana fail PDF");
    }
  };



  return (
    <div className="w-full space-y-6" id="form-container-panel">

      {/* Main Flow Layout Container - Centered Form Wizard */}
      <div className="flex justify-center items-start w-full" id="main-flow-wrap">
        {/* Form wizard card */}
        <div className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-premium overflow-hidden">
          {/* Form Banner Progress */}
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-6 text-slate-800">
            <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
              LDP SM LOK YUK KK
            </span>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold tracking-tight mt-1.5 text-slate-900">
              Borang Penilaian Kursus
            </h1>
            <p className="text-slate-500 text-xs mt-1">
              Sila isi borang maklum balas ini untuk menjana sijil penyertaan anda serta-merta.
            </p>
          </div>

          {/* Form Content body */}
          <div className="p-6 sm:p-8">
            {formError && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2.5 text-rose-700 text-sm mb-6 animate-shake" id="form-error-alert">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
                <div className="font-medium">{formError}</div>
              </div>
            )}

            {isSubmitting ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4" id="form-loading-spinner">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-sky-600 animate-spin"></div>
                  <Award className="w-7 h-7 text-sky-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-slate-800 text-lg">Hantar Penilaian & Menyediakan Sijil...</h3>
                  <p className="text-slate-500 text-sm max-w-sm px-4">
                    Data sedang disinkronisasikan ke pangkalan data Google Helaian. Sijil beresolusi tinggi PDF sedang dilakar di memori sistem.
                  </p>
                </div>
              </div>
            ) : submitSuccess ? (
              /* Celebration / success view */
              <div className="py-6 flex flex-col items-center text-center space-y-6" id="form-success-container">
                <div className="w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-100 flex items-center justify-center relative shadow-inner">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600" />
                  <Sparkles className="w-6 h-6 text-amber-500 absolute -top-1 -right-1 animate-bounce" />
                </div>

                <div className="space-y-2">
                  <h2 className="font-display font-extrabold text-2xl text-slate-800">
                    Selesai & Tahniah!
                  </h2>
                  <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">
                    Terima kasih atas perkongsian maklum balas anda untuk program ini. Profil anda disahkan bertugas di bawah anjuran Unit Latihan Dalam Perkhidmatan.
                  </p>
                </div>

                {/* API Response Diagnostic info */}
                <div className={`p-4 rounded-xl border text-xs text-left w-full space-y-1.5 ${
                  apiStatus === "success" 
                    ? "bg-slate-50 border-slate-100 text-slate-650"
                    : "bg-amber-50 border-amber-100 text-amber-900"
                }`}>
                  <div className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Status Hantaran Helaian Sheets:
                  </div>
                  <div className="flex items-center gap-1.5 font-medium leading-relaxed">
                    <span className={`inline-block w-2 h-2 rounded-full ${apiStatus === "success" ? "bg-emerald-500" : "bg-amber-500"}`}></span>
                    {apiResponseMsg}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full pt-4">
                  <button
                    onClick={handleDownloadOnly}
                    className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-sky-700 to-blue-800 hover:from-sky-800 hover:to-blue-900 text-white font-bold py-4 px-6 rounded-xl shadow-high transform active:scale-98 transition-all cursor-pointer"
                    id="success-download-btn"
                  >
                    <Download className="w-5 h-5" />
                    Muat Turun Sijil PDF (Landscape)
                  </button>

                  <button
                    onClick={handleResetForm}
                    className="flex-initial flex items-center justify-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 font-semibold py-3 px-5 rounded-xl transition-all cursor-pointer"
                    id="success-reset-btn"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Isi Baru
                  </button>
                </div>
              </div>
            ) : (
              /* Active Questionnaire Form steps */
              <form onSubmit={handleFormSubmit} className="space-y-6">
                
                {/* STEP 1: PERSONAL INFORMATION */}
                {currentStep === 1 && (
                  <div className="space-y-5 animate-fade-in" id="step-1-personal">
                    <div className="space-y-2">
                      <label htmlFor="nama-input" className="block text-slate-800 font-semibold text-sm flex items-center gap-1.5">
                        <User className="w-4 h-4 text-sky-600" />
                        Nama Penuh Peserta (Untuk Cetakan Sijil) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative rounded-xl shadow-sm">
                        <input
                          id="nama-input"
                          type="text"
                          required
                          placeholder="Contoh: AHMAD RAYYAN BIN CHE WAN"
                          value={namaPenuh}
                          onChange={e => setNamaPenuh(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-4 pr-10 text-slate-800 text-sm focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 outline-none transition-all placeholder-slate-400 font-medium uppercase"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                          <FileCheck className="w-4.5 h-4.5 text-slate-400" />
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed pl-1">
                        Sila pastikan ejaan nama penuh anda adalah betul. Nama ini akan dicetak tepat ke atas Templat Sijil Penyertaan anda. Sila gunakan huruf besar.
                      </p>
                    </div>

                    {/* Start evaluation trigger button */}
                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-sky-700 to-blue-800 hover:from-sky-850 hover:to-blue-900 text-white font-bold py-3.5 px-6 rounded-xl shadow-premium hover:shadow-high transition-all pointer-events-auto cursor-pointer"
                        id="start-eval-btn"
                      >
                        Seterusnya: Isi Penilaian
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: EVALUATION QUESTIONS 1 TO 4 */}
                {currentStep === 2 && (
                  <div className="space-y-6 animate-fade-in" id="step-2-eval">
                    <div className="bg-slate-50 px-4 py-2.5 rounded-lg text-slate-650 text-xs font-medium flex items-center justify-between border border-slate-100 mb-2">
                      <span>BAHAGIAN A: REKA BENTUK & KANDUNGAN</span>
                      <span className="font-mono text-sky-700 font-bold">Soalan 1 - 4 daripada 8</span>
                    </div>

                    <div className="space-y-5">
                      {SURVEY_QUESTIONS.slice(0, 4).map((q, idx) => {
                        const hasError = formError && !ratings[q.id] && formError.includes(`Soalan ${q.id.replace("Q", "")}`);
                        return (
                          <div 
                            key={q.id} 
                            className={`p-5 bg-white border rounded-xl hover:shadow-premium transition-all space-y-3.5 ${
                              hasError 
                                ? "border-rose-300 ring-2 ring-rose-500/10 bg-rose-50/5 animate-pulse" 
                                : "border-slate-100 hover:border-slate-200"
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              <span className={`font-mono text-xs font-bold px-2 py-1 rounded ${hasError ? "bg-rose-100 text-rose-700" : "bg-sky-50 text-sky-700"}`}>
                                Q{idx + 1}
                              </span>
                              <h3 className="text-slate-800 font-semibold text-sm leading-relaxed">{q.text}</h3>
                            </div>

                            {/* Radios 1-5 matrix rendering */}
                            <div className="grid grid-cols-5 gap-2 sm:gap-3" id={`rating-group-${q.id}`}>
                              {[1, 2, 3, 4, 5].map(num => {
                                const isSelected = ratings[q.id] === num;
                                return (
                                  <button
                                    key={num}
                                    type="button"
                                    onClick={() => handleRatingChange(q.id, num)}
                                    className={`py-3 px-1 rounded-xl border text-center font-bold text-xs sm:text-sm transition-all focus:outline-none flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                      isSelected
                                        ? "bg-slate-900 text-white border-slate-900 scale-102 shadow-premium"
                                        : "bg-slate-50 hover:bg-slate-100 text-slate-650 border-slate-200"
                                    }`}
                                    title={ratingLabels[num].text}
                                  >
                                    <span className="text-base sm:text-lg">{num}</span>
                                    <span className="text-[9px] font-normal hidden sm:line-clamp-1 leading-tight text-inherit">
                                      {num === 1 ? "Lemah" : num === 5 ? "Cemerlang" : ratingLabels[num].text.split(" ")[0]}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Display selected feedback explanation details */}
                            {ratings[q.id] && (
                              <div className="flex justify-between items-center text-[11px] px-2">
                                <span className="text-slate-400 font-medium">Ulasan skala pilihan:</span>
                                <span className={`font-semibold px-2 py-0.5 rounded-full ${ratingLabels[ratings[q.id]].bg} ${ratingLabels[ratings[q.id]].textCol} border ${ratingLabels[ratings[q.id]].border}`}>
                                  {ratings[q.id]} - {ratingLabels[ratings[q.id]].text}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold py-3 px-5 rounded-xl border border-slate-200 transition-all cursor-pointer"
                        id="eval-prev-btn"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Kembali
                      </button>

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-premium border border-blue-700 transition-all cursor-pointer"
                        id="eval-next-btn"
                      >
                        Soalan Seterusnya
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: EVALUATION QUESTIONS 5 TO 8 + COMMENT FIELD */}
                {currentStep === 3 && (
                  <div className="space-y-6 animate-fade-in" id="step-3-eval">
                    <div className="bg-slate-50 px-4 py-2.5 rounded-lg text-slate-650 text-xs font-medium flex items-center justify-between border border-slate-100 mb-2">
                      <span>BAHAGIAN B: IMPAK & RUMUSAN</span>
                      <span className="font-mono text-sky-700 font-bold">Soalan 5 - 8 daripada 8</span>
                    </div>

                    <div className="space-y-5">
                      {SURVEY_QUESTIONS.slice(4, 8).map((q, idx) => {
                        const hasError = formError && !ratings[q.id] && formError.includes(`Soalan ${q.id.replace("Q", "")}`);
                        return (
                          <div 
                            key={q.id} 
                            className={`p-5 bg-white border rounded-xl hover:shadow-premium transition-all space-y-3.5 ${
                              hasError 
                                ? "border-rose-300 ring-2 ring-rose-500/10 bg-rose-50/5 animate-pulse" 
                                : "border-slate-100 hover:border-slate-200"
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              <span className={`font-mono text-xs font-bold px-2 py-1 rounded ${hasError ? "bg-rose-100 text-rose-700" : "bg-sky-50 text-sky-700"}`}>
                                Q{idx + 5}
                              </span>
                              <h3 className="text-slate-800 font-semibold text-sm leading-relaxed">{q.text}</h3>
                            </div>

                            {/* Radios 1-5 matrix rendering */}
                            <div className="grid grid-cols-5 gap-2 sm:gap-3" id={`rating-group-${q.id}`}>
                              {[1, 2, 3, 4, 5].map(num => {
                                const isSelected = ratings[q.id] === num;
                                return (
                                  <button
                                    key={num}
                                    type="button"
                                    onClick={() => handleRatingChange(q.id, num)}
                                    className={`py-3 px-1 rounded-xl border text-center font-bold text-xs sm:text-sm transition-all focus:outline-none flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                      isSelected
                                        ? "bg-slate-900 text-white border-slate-900 scale-102 shadow-premium"
                                        : "bg-slate-50 hover:bg-slate-100 text-slate-650 border-slate-200"
                                    }`}
                                    title={ratingLabels[num].text}
                                  >
                                    <span className="text-base sm:text-lg">{num}</span>
                                    <span className="text-[9px] font-normal hidden sm:line-clamp-1 leading-tight text-inherit">
                                      {num === 1 ? "Lemah" : num === 5 ? "Cemerlang" : ratingLabels[num].text.split(" ")[0]}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Selected item label detail */}
                            {ratings[q.id] && (
                              <div className="flex justify-between items-center text-[11px] px-2">
                                <span className="text-slate-400 font-medium">Ulasan skala pilihan:</span>
                                <span className={`font-semibold px-2 py-0.5 rounded-full ${ratingLabels[ratings[q.id]].bg} ${ratingLabels[ratings[q.id]].textCol} border ${ratingLabels[ratings[q.id]].border}`}>
                                  {ratings[q.id]} - {ratingLabels[ratings[q.id]].text}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* Comment Box */}
                      <div className="p-5 bg-white border border-slate-100 rounded-xl hover:border-slate-200 hover:shadow-premium transition-all space-y-2">
                        <label htmlFor="comments-input" className="block text-slate-800 font-semibold text-sm flex items-center gap-1.5">
                          <MessageSquare className="w-4 h-4 text-sky-600" />
                          Ulasan / Cadangan Penambahbaikan (Pilihan)
                        </label>
                        <textarea
                          id="comments-input"
                          rows={3}
                          placeholder="Tulis ulasan, cadangan atau komen anda di sini..."
                          value={komen}
                          onChange={e => setKomen(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-sm focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 outline-none transition-all placeholder-slate-400 font-medium whitespace-pre-wrap"
                        />
                        <p className="text-[10px] text-slate-400 pl-1 leading-normal">
                          Cadangan ikhlas anda amat bermakna bagi membantu Unit LDP terus menganjurkan program berkualiti tinggi di masa hadapan.
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold py-3 px-5 rounded-xl border border-slate-200 transition-all cursor-pointer"
                        id="eval-prev-btn-2"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Kembali
                      </button>

                      <button
                        type="submit"
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-premium hover:shadow-high transition-all cursor-pointer"
                        id="submit-form-btn"
                      >
                        Hantar & Jana Sijil
                        <Send className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
