export const recaptDummyData = {
  success: true,
  message: "Navigasi berhasil diambil",
  data: {
    assessment: {
      id: 1,
      code: "SKM.RPL/2025",
      tuk: "sewaktu",
      schedule: {
        id: 1,
        start_date: "2023-12-01T00:00:00.000Z",
        end_date: "2023-12-05T00:00:00.000Z",
        location: "Gedung LSP Teknologi Lt. 3",
        assessor: {
          id: 1,
          full_name: "Assessor Pertama"
        }
      },
      assesses: [
        { id: 1, name: "Asesi Pertama", status: "Competent" },
        { id: 2, name: "Asesi Dua", status: "Competent" },
        { id: 3, name: "Asesi Tiga", status: "Competent" },
        { id: 4, name: "Asesi Empat", status: "Competent" },
        { id: 5, name: "Asesi Lima", status: "Competent" },
        { id: 6, name: "Asesi Enam", status: "Not Competent" },
        { id: 7, name: "Asesi Tujuh", status: "Not Competent" },
        { id: 8, name: "Asesi Delapan", status: "Not Competent" },
        { id: 9, name: "Asesi Sembilan", status: "Competent" },
        { id: 10, name: "Asesi Sepuluh", status: "Competent" },
        { id: 11, name: "Asesi Sebelas", status: "Competent" },
        { id: 12, name: "Asesi Dua Belas", status: "Not Competent" },
        { id: 13, name: "Asesi Tiga Belas", status: "Not Competent" },
        { id: 14, name: "Asesi Empat Belas", status: "Not Competent" },
        { id: 15, name: "Asesi Lima Belas", status: "Not Competent" },
        // { id: 16, name: "Asesi Enam Belas", status: "Not Competent" },
        // { id: 17, name: "Asesi Tujuh Belas", status: "Competent" },
        // { id: 18, name: "Asesi Delapan Belas", status: "Competent" },
        // { id: 19, name: "Asesi Sembilan Belas", status: "Competent" },
        // { id: 20, name: "Asesi Dua Puluh", status: "Competent" },
        // { id: 21, name: "Asesi Dua Satu", status: "Not Competent" },
        // { id: 22, name: "Asesi Dua Dua", status: "Not Competent" },
        // { id: 23, name: "Asesi Dua Tiga", status: "Not Competent" },
        // { id: 24, name: "Asesi Dua Empat", status: "Not Competent" },
        // { id: 25, name: "Asesi Dua Lima", status: "Not Competent" },
        // { id: 26, name: "Asesi Dua Enam", status: "Not Competent" },
        // { id: 27, name: "Asesi Dua Tujuh", status: "Competent" },
        // { id: 28, name: "Asesi Dua Delapan", status: "Competent" },
        // { id: 29, name: "Asesi Dua Sembilan", status: "Competent" },
        // { id: 30, name: "Asesi Tiga Puluh", status: "Competent" },
        // { id: 31, name: "Asesi Tiga Satu", status: "Not Competent" },
        // { id: 32, name: "Asesi Tiga Dua", status: "Not Competent" },
        // { id: 33, name: "Asesi Tiga Tiga", status: "Not Competent" },
        // { id: 34, name: "Asesi Tiga Empat", status: "Not Competent" },
        // { id: 35, name: "Asesi Tiga Lima", status: "Not Competent" },
        // { id: 36, name: "Asesi Tiga Enam", status: "Not Competent" },
      ],
      summary: {
        total_assessees: 3,
        total_competent: 1,
        total_incompetent: 2,
        total_ongoing: 0
      }
    }
  }
};

export interface RecaptData {
  success: boolean;
  message: string;
  data: {
    assessment: {
      id: number;
      code: string;
      tuk: string;
      schedule: {
        id: number;
        startDate: string;
        endDate: string;
        location: string;
        assessor: {
          id: number;
          fullName: string;
        }
      };
      assessments: {
        id: number;
        name: string;
        status: string;
      }[];
      summary: {
        totalAssessments: number;
        totalCompetent: number;
        totalIncompetent: number;
        totalOngoing: number;
      }
    }
  }
}
