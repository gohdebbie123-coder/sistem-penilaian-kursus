export interface SurveyData {
  namaPenuh: string;
  ratings: Record<string, number>; // "Q1" to "Q8" mapped to 1-5
  komen: string;
}

export interface Question {
  id: string; // "Q1", "Q2", etc.
  text: string;
  category: "kandungan" | "penyampaian" | "aktiviti" | "tempoh" | "kemudahan" | "impak" | "aplikasi" | "keseluruhan";
}

export const SURVEY_QUESTIONS: Question[] = [
  { id: "Q1", text: "Kandungan kursus mudah difahami", category: "kandungan" },
  { id: "Q2", text: "Penyampaian penceramah berkesan", category: "penyampaian" },
  { id: "Q3", text: "Aktiviti kursus membantu pemahaman", category: "aktiviti" },
  { id: "Q4", text: "Tempoh kursus sesuai", category: "tempoh" },
  { id: "Q5", text: "Kemudahan kursus memuaskan", category: "kemudahan" },
  { id: "Q6", text: "Kursus meningkatkan pengetahuan AI dan teknologi digital", category: "impak" },
  { id: "Q7", text: "Saya akan mengaplikasikan ilmu yang dipelajari", category: "aplikasi" },
  { id: "Q8", text: "Secara keseluruhan kursus ini sangat baik", category: "keseluruhan" }
];

export interface ProgramInfo {
  namaKursus: string;
  tarikh: string;
  tempat: string;
  masa: string;
  anjuran: string;
  pengetua: string;
  tempohJam: number;
}

export const PROGRAM_INFO: ProgramInfo = {
  namaKursus: "PEMERKASAAN AI DAN TEKNOLOGI DIGITAL DALAM PENDIDIKAN",
  tarikh: "13 Jun 2026",
  tempat: "SM LOK YUK KOTA KINABALU (CF)",
  masa: "7.30 pagi – 1.30 petang",
  anjuran: "Unit Latihan Dalam Perkhidmatan (LDP)",
  pengetua: "En. Thien Nyuk Kong",
  tempohJam: 6
};
