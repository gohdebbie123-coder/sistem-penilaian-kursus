import React, { useState } from "react";
import { Check, Copy, ExternalLink, HelpCircle, Server, Settings, ShieldAlert, Terminal } from "lucide-react";

export default function SetupInstructions() {
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedDeployment, setCopiedDeployment] = useState(false);

  const googleScriptCode = `/**
 * Google Apps Script untuk Sistem Penilaian Kursus & Penjanaan Sijil
 * 
 * CARA PENYEDIAAN:
 * 1. Buka borang Google Sheets baru: https://sheets.new
 * 2. Klik menu 'Extensions' -> 'Apps Script'
 * 3. Padam semua kod asal dalam Code.gs, salin dan tampal kod di bawah.
 * 4. Klik ikon Save (Disket).
 * 5. Klik 'Deploy' -> 'New deployment'.
 * 6. Pilih Jenis (Select type): 'Web app'.
 * 7. Konfigurasi Web App:
 *    - Description: "Sistem Penilaian LDP"
 *    - Execute as: "Me" (Alamat e-mel moe-dl / gmail anda)
 *    - Who has access: "Anyone" (Sangat penting supaya borang boleh hantar data!)
 * 8. Klik 'Deploy'. Klik 'Authorize access' jika diminta dan teruskan (klik Advanced -> Go to ... (unsafe)).
 * 9. Salin URL 'Web App' yang dijana (berakhir dengan /exec).
 * 10. Tampal URL tersebut ke dalam bahagian Konfigurasi Aplikasi ini!
 */

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var timestamp = new Date();
  var namaPenuh = "";
  var q1 = "", q2 = "", q3 = "", q4 = "", q5 = "", q6 = "", q7 = "", q8 = "";
  var komen = "";
  
  try {
    if (e && e.postData && e.postData.contents) {
      var data = JSON.parse(e.postData.contents);
      namaPenuh = data.namaPenuh || "";
      q1 = data.Q1 || -1;
      q2 = data.Q2 || -1;
      q3 = data.Q3 || -1;
      q4 = data.Q4 || -1;
      q5 = data.Q5 || -1;
      q6 = data.Q6 || -1;
      q7 = data.Q7 || -1;
      q8 = data.Q8 || -1;
      komen = data.komen || "";
    } else if (e && e.parameter) {
      namaPenuh = e.parameter.namaPenuh || "";
      q1 = e.parameter.Q1 || -1;
      q2 = e.parameter.Q2 || -1;
      q3 = e.parameter.Q3 || -1;
      q4 = e.parameter.Q4 || -1;
      q5 = e.parameter.Q5 || -1;
      q6 = e.parameter.Q6 || -1;
      q7 = e.parameter.Q7 || -1;
      q8 = e.parameter.Q8 || -1;
      komen = e.parameter.komen || "";
    }
    
    // Pastikan baris pertama ada header jika helaian masih kosong
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Timestamp",
        "Nama Penuh",
        "Q1: Kandungan Kursus",
        "Q2: Penyampaian",
        "Q3: Aktiviti",
        "Q4: Tempoh",
        "Q5: Kemudahan",
        "Q6: Impak Pengetahuan",
        "Q7: Pengaplikasian",
        "Q8: Keseluruhan",
        "Ulasan / Komen"
      ]);
    }
    
    // Masukkan data baru ke baris terakhir
    sheet.appendRow([
      timestamp, 
      namaPenuh, 
      q1, 
      q2, 
      q3, 
      q4, 
      q5, 
      q6, 
      q7, 
      q8, 
      komen
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({
      "status": "success",
      "message": "Sistem LDP: Penilaian untuk " + namaPenuh + " berjaya direkodkan!"
    }))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeaders({
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      "status": "error",
      "message": err.toString()
    }))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeaders({
      "Access-Control-Allow-Origin": "*"
    });
  }
}

function doGet(e) {
  return ContentService.createTextOutput("Sistem Penilaian Kursus & Penjanaan Sijil sedang aktif!")
  .setMimeType(ContentService.MimeType.TEXT);
}

function doOptions(e) {
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeaders({
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
}`;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(googleScriptCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-premium p-6 sm:p-8 space-y-8" id="setup-instructions-section">
      <div className="border-b border-slate-200 pb-5">
        <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-800 flex items-center gap-2">
          <Settings className="w-6 h-6 text-blue-600 animate-spin-slow" />
          Panduan Integrasi Google Sheets & Deployment
        </h2>
        <p className="text-slate-500 text-sm mt-1">
          Ikuti langkah mudah di bawah untuk menyambungkan borang fizikal terus ke pangkalan data Google Sheets dan mengaktifkan sijil automatik.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Google sheets instructions */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-mono">1</span>
            <h3>Penyediaan Google Sheets (Apps Script)</h3>
          </div>

          <p className="text-slate-600 text-sm leading-relaxed">
            Google Apps Script bertindak sebagai jambatan API yang selamat (CORS-enabled) bagi memasukkan data nama dan skala daripada aplikasi ke helaian Google Sheets secara automatik.
          </p>

          <ol className="space-y-3 text-sm text-slate-600 pl-4 list-decimal">
            <li>
              Bina helaian kosong di Google Sheets melalui tautan{" "}
              <a
                href="https://sheets.new"
                target="_blank"
                rel="noreferrer"
                className="text-blue-650 hover:underline font-medium inline-flex items-center gap-0.5"
              >
                sheets.new <ExternalLink className="w-3 h-3" />
              </a>.
            </li>
            <li>
              Pilih menu <strong className="text-slate-800">Extensions &gt; Apps Script</strong> dari menu atas Google Sheets.
            </li>
            <li>
              Padam semua kod sedia ada dalam editor dan tampal kod di sebelah kanan.
            </li>
            <li>
              Klik butang simpan (ikon cakera baris atas) dan klik <strong className="text-slate-800">Deploy &gt; New Deployment</strong>.
            </li>
            <li>
              Gunakan tetapan: 
              <ul className="list-disc pl-5 mt-1 space-y-1 text-xs">
                <li>Select type: <strong className="text-slate-700">Web app</strong></li>
                <li>Execute as: <strong className="text-slate-700">Me (your-gmail)</strong></li>
                <li>Who has access: <strong className="text-slate-700 text-blue-700">Anyone</strong> (sangat penting!)</li>
              </ul>
            </li>
            <li>
              Tekan <strong className="text-blue-700">Deploy</strong>, benarkan kebenaran (grant permissions), dan salin <span className="font-mono text-xs bg-slate-100 text-slate-700 px-1 rounded">Web App URL</span>.
            </li>
            <li>
              Tampal URL tersebut ke bahagian konfigurasi borang di atas atau di fail kod aplikasi secara kekal.
            </li>
          </ol>

          {/* DELIMA / MOE 403 FORBIDDEN WARNING BOX */}
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-200/80 flex items-start gap-3" id="delima-alert-box">
            <ShieldAlert className="w-5.5 h-5.5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-850 space-y-1">
              <strong className="font-bold text-amber-800 block">⚠️ PENTING: Untuk Akaun KPM @moe-dl.edu.my (DELIMa)</strong>
              <p className="leading-relaxed">
                Sistem Google Workspace Kementerian Pendidikan (KPM) secara lalai menyekat Web App kepada ahli organisasi sahaja. Bagi mengelakkan <strong>Ralat 403 (Forbidden)</strong> di telefon bimbit peserta:
              </p>
              <ul className="list-decimal pl-4 space-y-1 mt-1 text-slate-700 font-medium">
                <li>Semasa fasa Deploy, pastikan pilih hantaran akses <strong className="text-amber-900 font-bold">Anyone (Sesiapa sahaja)</strong> — bukan "Anyone within Ministry of Education".</li>
                <li>Sekiranya anda menukar atau mengemas kini kod Apps Script, anda <strong>mesti melakukan New Deployment</strong>. Memilih versi lama tidak akan mengemas kini perubahan kebenaran di pelayan Google!</li>
              </ul>
            </div>
          </div>
          
          <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-200/60 flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-800">
              <strong className="font-semibold block">Bagaimana ujian dijalankan tanpa SCRIPT_URL?</strong>
              Aplikasi ini mempunyai kecerdasan buatan simulasi pangkalan data! Jika tiada URL yang dimasukkan, sijil penyertaan tetap dijana secara automatik dengan sempurna bagi memudahkan pengesahan reka bentuk serta-merta.
            </div>
          </div>
        </div>

        {/* Script code with copy */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-slate-700 text-sm font-semibold flex items-center gap-1.5 font-mono">
              <Terminal className="w-4 h-4 text-slate-500" /> Code.gs
            </div>
            <button
              id="copy-script-btn"
              onClick={handleCopyScript}
              className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border transition-all ${
                copiedScript
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200 cursor-pointer"
              }`}
            >
              {copiedScript ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Disalin!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Salin Kod Apps Script
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 rounded-xl p-4 font-mono text-[11px] leading-relaxed text-slate-300 max-h-[380px] overflow-y-auto border border-slate-900 shadow-inner">
            <pre className="whitespace-pre-wrap">{googleScriptCode}</pre>
          </div>
        </div>
      </div>

      {/* Guide for deploying HTML to Netlify / GitHub / Firebase */}
      <div className="border-t border-slate-200 pt-6">
        <div className="flex items-center gap-2 text-slate-800 font-semibold text-base mb-4">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-mono font-bold">2</span>
          <h3>Langkah Deployment Sijil Mudah Ke Awan (Cloud Host)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Netlify */}
          <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-200 transition-all">
            <div className="flex items-center gap-2 font-display font-semibold text-slate-800 mb-2">
              <Server className="w-5 h-5 text-blue-600" />
              Netlify (Terpantas)
            </div>
            <p className="text-slate-600 text-xs leading-relaxed">
              1. Kompilasi aplikasi melalui arahan <code className="bg-slate-200 px-1 rounded font-mono">npm run build</code>.<br />
              2. Pasang fail <code className="bg-slate-200 px-1 rounded font-mono">index.html</code> (atau folder <code className="bg-slate-200 px-1 rounded font-mono">dist</code>) dan tarik-lepas terus ke papan pemuka <a href="https://app.netlify.com" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">Netlify Drop</a>.<br />
              3. Aplikasi sedia dilancarkan di URL awam anda dalam beberapa saat sahaja.
            </p>
          </div>

          {/* GitHub Pages */}
          <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-200 transition-all">
            <div className="flex items-center gap-2 font-display font-semibold text-slate-800 mb-2">
              <Check className="w-5 h-5 text-blue-600" />
              GitHub Pages (Klasik)
            </div>
            <p className="text-slate-600 text-xs leading-relaxed">
              1. Cipta repositori baru di GitHub dengan nama bersesuaian.<br />
              2. Kompilasi projek dan hantar (push) kod HTML dan folder aset ke dalam repositori tersebut.<br />
              3. Pergi ke tab <strong className="text-slate-700">Settings &gt; Pages</strong> di GitHub, pilih cabang <code className="bg-slate-200 px-1 rounded font-mono">main</code> atau <code className="bg-slate-200 px-1 rounded font-mono">docs</code>, klik Save.
            </p>
          </div>

          {/* Firebase Hosting */}
          <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-200 transition-all">
            <div className="flex items-center gap-2 font-display font-semibold text-slate-800 mb-2">
              <ShieldAlert className="w-5 h-5 text-blue-600" />
              Firebase Hosting (Kukuh)
            </div>
            <p className="text-slate-600 text-xs leading-relaxed">
              1. Jalankan arahan terminal <code className="bg-slate-200 px-1 rounded font-mono">npm install -g firebase-tools</code>.<br />
              2. Log masuk menggunakan google SDK: <code className="bg-slate-200 px-1 rounded font-mono">firebase login</code> diikuti oleh <code className="bg-slate-200 px-1 rounded font-mono">firebase init</code>.<br />
              3. Pilih Firebase Hosting, konfigurasikan projek dan laksanakan deploy melalui <code className="bg-slate-200 px-1 rounded font-mono">firebase deploy</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
