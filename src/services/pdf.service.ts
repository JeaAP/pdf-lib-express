// need ====================================
import { Request, Response } from "express";
import QRCode from "qrcode";
import { PDFPage, PDFFont, PDFDocument, StandardFonts, RGB, rgb, TextAlignment, drawTextLines } from "pdf-lib";
import fs from "fs";
import path from "path";
// need ====================================
import { recaptDummyData, RecaptData } from "../data/dummyData";

function createOutputDirIfNotExist() {
  const outputDir = path.join(__dirname, "../../output");
  if(!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }

  return outputDir;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[\/\\:*?"<>|]/g, "_").replace(/\s+/g, "_");
}

export async function generatePDF() {
  const pdfDoc = await PDFDocument.create();
  const outputDir = createOutputDirIfNotExist();

  const page = pdfDoc.addPage([400, 600]);
  page.drawText("test", {
    x: 100,
    y: 500,
    size: 24,
    color: rgb(0, 0, 0),
  });

  const outputFilePath = path.join(outputDir, "output.pdf");
  if(fs.existsSync(outputFilePath)) {
    const stats = fs.statSync(outputFilePath);
    const lastModifiedTime = stats.mtimeMs;
    const currentTime = Date.now();
    const diff = currentTime - lastModifiedTime;
    if(diff < 1000) { // 1 second
      console.log("Last modified time is less than 1 second ago, skipping update.");
      return fs.readFileSync(outputFilePath);
    }
  }

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(outputFilePath, pdfBytes);

  console.log("PDF generated and saved to", outputFilePath);

  return pdfBytes;
}

export async function modifyPDF(req: Request, res: Response) {
  const templateFilePath = path.join(__dirname, "../../templates/11. FR.IA.02. Tugas Praktik Demonstrasi_Rev Feb.pdf");
  try {
    const templateBytes = await fs.promises.readFile(templateFilePath);
    const pdfDoc = await PDFDocument.load(templateBytes);
    const outputDir = createOutputDirIfNotExist();

    const pages = pdfDoc.getPages();
    const firstPage = pages[0] as any;

    if(firstPage) {
      const assesseeName = sanitizeFileName(req.body.assesseeName);
      const assessorName = sanitizeFileName(req.body.assessorName);
      const date = sanitizeFileName(req.body.date);

      firstPage.drawText(assesseeName, { x: 120, y: 450, size: 12 });
      firstPage.drawText(assessorName, { x: 270, y: 450, size: 12 });
      firstPage.drawText(date, { x: 420, y: 450, size: 12 });

      const pdfBytes = await pdfDoc.save();
      const outputFilePath = path.join(outputDir, `output_${assesseeName}-${assessorName}-${date}.pdf`);
      await fs.promises.writeFile(outputFilePath, pdfBytes);
      res.status(200).json({ message: "PDF generated and saved to", outputFilePath });
    } else {
      res.status(500).json({ message: "Failed to modify PDF" });
    }
  } catch (err) {
    console.error("❌ Error modify PDF:", err);
    res.status(500).json({ message: "Failed to modify PDF" });
  }
}

// export async function generateRecaptPD1() {
//   // 1. Buat dokumen PDF baru
//   const pdfDoc = await PDFDocument.create();

//   // 2. Pastikan folder output sudah ada (kalau belum, buat)
//   const outputDir = createOutputDirIfNotExist();

//   // 3. Tambahkan 1 halaman ukuran A4
//   const page = pdfDoc.addPage([595.28, 841.89]);
//   const { height } = page.getSize();

//   // 4. Load font standar
//   const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
//   const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

//   let y = height - 50;

//   // === HEADER / JUDUL ===
//   page.drawText("Rekapitulasi Assessment", {
//     x: 180,
//     y,
//     size: 18,
//     font: fontBold,
//     color: rgb(0, 0, 0),
//   });

//   y -= 40;

//   const assessment = recaptDummyData.data.assessment;

//   // === INFO ASSESSMENT ===
//   page.drawText(`Kode Assessment: ${assessment.code}`, {
//     x: 50,
//     y,
//     size: 12,
//     font,
//   });
//   y -= 20;

//   page.drawText(
//     `Jadwal: ${assessment.schedule.start_date} s/d ${assessment.schedule.end_date}`,
//     { x: 50, y, size: 12, font }
//   );
//   y -= 20;

//   page.drawText(`Lokasi: ${assessment.schedule.location}`, {
//     x: 50,
//     y,
//     size: 12,
//     font,
//   });
//   y -= 20;

//   page.drawText(`Assessor: ${assessment.schedule.assessor.full_name}`, {
//     x: 50,
//     y,
//     size: 12,
//     font,
//   });

//   y -= 40;

//   // === KONFIGURASI TABEL ===
//   const tableTop = y;
//   const rowHeight = 25;
//   const colWidths = [40, 200, 200];
//   const headers = ["No", "Nama Asesi", "Status"];

//   // Header tabel
//   let x = 50;
//   headers.forEach((h, i) => {
//     page.drawRectangle({
//       x,
//       y,
//       width: colWidths[i] ?? 0,
//       height: rowHeight,
//       color: rgb(0.8, 0.8, 0.8),
//       borderColor: rgb(0, 0, 0),
//       borderWidth: 1,
//     });

//     page.drawText(h, {
//       x: x + 5,
//       y: y + 7,
//       size: 12,
//       font: fontBold,
//       color: rgb(0, 0, 0),
//     });

//     x += colWidths[i] ?? 0;
//   });

//   // Isi tabel
//   let rowY = tableTop - rowHeight;
//   assessment.assessees.forEach((a, idx) => {
//     let colX = 50;

//     for (let i = 0; i < colWidths.length; i++) {
//       page.drawRectangle({
//         x: colX,
//         y: rowY,
//         width: colWidths[i] ?? 0,
//         height: rowHeight,
//         borderColor: rgb(0, 0, 0),
//         borderWidth: 1,
//       });
//       colX += colWidths[i] ?? 0;
//     }

//     colX = 50;
//     page.drawText((idx + 1).toString(), {
//       x: colX + 5,
//       y: rowY + 7,
//       size: 12,
//       font,
//     });

//     colX += colWidths[0] ?? 0;
//     page.drawText(a.name, {
//       x: colX + 5,
//       y: rowY + 7,
//       size: 12,
//       font,
//     });

//     colX += colWidths[1] ?? 0;
//     page.drawText(a.status, {
//       x: colX + 5,
//       y: rowY + 7,
//       size: 12,
//       font,
//     });

//     rowY -= rowHeight;
//   });

//   // === SIMPAN PDF ===
//   const pdfBytes = await pdfDoc.save();
//   const outputFilePath = path.join(outputDir, `rekapitulasi.pdf`);
//   await fs.promises.writeFile(outputFilePath, pdfBytes);

//   return pdfBytes;
// }

// export async function generateRecaptPDF2() {
//   const pdfDoc = await PDFDocument.create();
//   const page = pdfDoc.addPage([595.28, 841.89]);
//   const { height } = page.getSize();

//   const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
//   const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

//   let y = height - 150; // kasih jarak untuk header/logo nanti

//   // === TEKS PEMBUKA ===
//   page.drawText(
//     "Pada hari ini Selasa, tanggal 25 bulan Februari tahun 2025 jam 08.30\n" +
//     "sampai dengan 15.00 bertempat di TUK SMKS PGRI 24 Jakarta ruang Lab RPL 01\n" +
//     "telah dilaksanakan pemberian rekomendasi penilaian terhadap peserta\n" +
//     "yang namanya tercantum dibawah ini :",
//     { x: 50, y, size: 11, font }
//   );

//   y -= 80;

//   // === KONFIGURASI TABEL ===
//   const rowHeight = 25;
//   const colWidths = [40, 250, 60, 60]; // No, Nama, K, BK
//   const headers = ["No", "Nama Peserta", "K", "BK"];

//   // Header tabel
//   let x = 50;
//   headers.forEach((h, i) => {
//     page.drawRectangle({
//       x, y, width: colWidths[i] ?? 0, height: rowHeight,
//       color: rgb(0.8, 0.8, 0.8),
//       borderColor: rgb(0, 0, 0),
//       borderWidth: 1,
//     });
//     page.drawText(h, { x: x + 5, y: y + 7, size: 11, font: fontBold });
//     x += colWidths[i] ?? 0;
//   });

//   // Isi tabel
//   let rowY = y - rowHeight;
//   recaptDummyData.data.assessment.assessees.forEach((a, idx) => {
//     let colX = 50;
//     // gambar kotak
//     colWidths.forEach((w) => {
//       page.drawRectangle({
//         x: colX, y: rowY, width: w, height: rowHeight,
//         borderColor: rgb(0, 0, 0),
//         borderWidth: 1,
//       });
//       colX += w;
//     });

//     colX = 50;
//     page.drawText((idx + 1).toString(), { x: colX + 5, y: rowY + 7, size: 11, font });
//     colX += colWidths[0] ?? 0;

//     page.drawText(a.name, { x: colX + 5, y: rowY + 7, size: 11, font });
//     colX += colWidths[1] ?? 0;

//     // isi kolom K / BK
//     if (a.status === "Competent") {
//       page.drawText("V", { x: colX + 25, y: rowY + 7, size: 12, font: fontBold });
//     }
//     colX += colWidths[2] ?? 0;

//     if (a.status === "Not Competent") {
//       page.drawText("V", { x: colX + 25, y: rowY + 7, size: 12, font: fontBold });
//     }

//     rowY -= rowHeight;
//   });

//   y = rowY - 40;

//   // === CATATAN BAWAH ===
//   page.drawText("Selama pelaksanaan pemberian rekomendasi telah terjadi hal penting sebagai berikut :", {
//     x: 50, y, size: 11, font
//   });
//   y -= 20;

//   page.drawText("[ ] Tertib dan lancar", { x: 60, y, size: 11, font });
//   y -= 20;
//   page.drawText("[ ] Tertib dan lancar dengan catatan: ....................", { x: 60, y, size: 11, font });

//   y -= 60;
//   page.drawText("Jakarta, 25/02/2025", { x: 400, y, size: 11, font });
//   y -= 40;
//   page.drawText("Asessor", { x: 430, y, size: 11, font });

//   const pdfBytes = await pdfDoc.save();
//   await fs.promises.writeFile(path.join(createOutputDirIfNotExist(), `rekapitulasi.pdf`), pdfBytes);
//   return pdfBytes;
// }

type TextAlign = "left" | "center" | "right" | "justify";

/**
 * Menggambar paragraf sederhana (satu font saja)
 * Support alignment: left, right, center, justify
 */
export function drawParagraph(
  page: PDFPage,
  text: string,
  startX: number,
  startY: number,
  font: PDFFont,
  size: number,
  align: TextAlign = "left",
  color: RGB = rgb(0, 0, 0),
  maxWidth?: number,
  lineHeight: number = size + 4
): number {
  const { width } = page.getSize();
  const usableWidth = maxWidth ?? width - startX * 2;

  const words = text.split(" ");
  let line = "";
  let y = startY;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const testWidth =
      font.widthOfTextAtSize(testLine + " ", size) +
      font.widthOfTextAtSize(" ", size);

    // Jika panjang kalimat melebihi lebar halaman → turun baris
    if (testWidth > usableWidth && line) {
      drawLine(page, line, startX, y, font, size, align, color, usableWidth, width);
      y -= lineHeight;
      line = words[i] ?? "";
    } else {
      line = testLine ?? "";
    }
  }

  // Baris terakhir → tidak justify
  if (line) {
    drawLine(
      page,
      line,
      startX,
      y,
      font,
      size,
      align === "justify" ? "left" : align,
      color,
      usableWidth,
      width
    );
    y -= lineHeight;
  }

  return y; // posisi Y terakhir setelah paragraf
}

/**
 * Menggambar 1 baris teks (helper untuk drawParagraph)
 * Menangani align left, right, center, dan justify
 */
function drawLine(
  page: PDFPage,
  line: string,
  startX: number,
  y: number,
  font: PDFFont,
  size: number,
  align: TextAlign,
  color: RGB,
  usableWidth: number,
  pageWidth: number
) {
  const words = line.split(" ");
  const lineWidth = font.widthOfTextAtSize(line, size);

  if (align === "justify" && words.length > 1) {
    // Mode justify: distribusikan spasi ekstra antar kata
    const spaceCount = words.length - 1;
    const totalSpaceWidth =
      usableWidth - (lineWidth - font.widthOfTextAtSize(" ", size) * spaceCount);
    const extraSpace = totalSpaceWidth / spaceCount;

    let x = startX;
    words.forEach((word, idx) => {
      page.drawText(word, { x, y, size, font, color });
      if (idx < words.length - 1) {
        x +=
          font.widthOfTextAtSize(word, size) +
          font.widthOfTextAtSize(" ", size) +
          extraSpace;
      }
    });
  } else {
    // Mode left, center, right
    let x: number;
    switch (align) {
      case "center":
        x = (pageWidth - lineWidth) / 2;
        break;
      case "right":
        x = pageWidth - startX - lineWidth;
        break;
      case "left":
      default:
        x = startX;
    }

    page.drawText(line, { x, y, size, font, color });
  }
}

/**
 * Menggambar paragraf campuran (multi-font, misalnya sebagian bold).
 * Support alignment: left, right, center, justify.
 */
function drawMixedParagraph(
  page: PDFPage,
  parts: { text: string; font: PDFFont }[],
  startX: number,
  startY: number,
  size: number,
  color: RGB,
  maxWidth: number,
  lineHeight: number,
  align: TextAlign = "left"
): number {
  let lines: { text: string; font: PDFFont }[][] = [[]];
  let currentLineWidth = 0;

  // Proses kata demi kata → pecah ke beberapa baris
  parts.forEach((part) => {
    const words = part.text.split(" ");
    words.forEach((word, idx) => {
      const wordWithSpace = idx < words.length - 1 ? word + " " : word;
      const w = part.font.widthOfTextAtSize(wordWithSpace, size);

      let currentLine = lines[lines.length - 1]!;
      if (currentLineWidth + w > maxWidth && currentLine.length > 0) {
        // Baris penuh → buat baris baru
        currentLine = [];
        lines.push(currentLine);
        currentLineWidth = 0;
      }

      currentLine.push({ text: wordWithSpace, font: part.font });
      currentLineWidth += w;
    });
  });

  let y = startY;

  // Gambar setiap baris dengan alignment sesuai
  lines.forEach((lineParts, lineIdx) => {
    const lineWidth = lineParts.reduce(
      (sum, part) => sum + part.font.widthOfTextAtSize(part.text, size),
      0
    );

    let x: number;

    if (align === "center") {
      x = startX + (maxWidth - lineWidth) / 2;
    } else if (align === "right") {
      x = startX + (maxWidth - lineWidth);
    } else if (align === "justify" && lineIdx < lines.length - 1 && lineParts.length > 1) {
      // mode justify (kecuali baris terakhir)
      const totalWordWidth = lineWidth;
      const gapCount = lineParts.length - 1;
      const totalSpace = maxWidth - totalWordWidth;
      const extraSpace = totalSpace / gapCount;

      x = startX;
      lineParts.forEach((part, idx) => {
        page.drawText(part.text, { x, y, size, font: part.font, color });
        x += part.font.widthOfTextAtSize(part.text, size);
        if (idx < lineParts.length - 1) {
          x += extraSpace;
        }
      });

      y -= lineHeight;
      return;
    } else {
      // default: left
      x = startX;
    }

    // Gambar normal (left, center, right, atau justify-last-line)
    lineParts.forEach((part) => {
      page.drawText(part.text, { x, y, size, font: part.font, color });
      x += part.font.widthOfTextAtSize(part.text, size);
    });

    y -= lineHeight;
  });

  return y;
}

export async function generateRecaptPDF() {
  // === Ambil data dummy (sementara) ===
  const assessment = recaptDummyData.data.assessment;
  const schedule = assessment.schedule;

  // === Format tanggal & waktu ===
  const start = new Date(schedule.start_date);
  const end = new Date(schedule.end_date);

  const days = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  const months = [
    "Januari","Februari","Maret","April","Mei","Juni",
    "Juli","Agustus","September","Oktober","November","Desember"
  ];

  const startDay = days[start.getDay()];
  const startDate = start.getDate();
  const startMonth = months[start.getMonth()];
  const startYear = start.getFullYear();

  const startHour = (`0${start.getHours()}`).slice(-2);
  const startMinute = (`0${start.getMinutes()}`).slice(-2);
  const endHour = (`0${end.getHours()}`).slice(-2);
  const endMinute = (`0${end.getMinutes()}`).slice(-2);

  // === 1. Buat dokumen PDF baru ===
  const pdfDoc = await PDFDocument.create();

  // === 2. Pastikan folder output tersedia ===
  const outputDir = createOutputDirIfNotExist();

  // === 3. Tambah halaman baru (F4) ===
  const page = pdfDoc.addPage([612, 936]);

  // === 4. Embed font ===
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const iconFont = await pdfDoc.embedFont(StandardFonts.ZapfDingbats);

  const fontSizeSmall = 11;
  const pageWidth = page.getWidth();

  // === 5. Set posisi awal ===
  let y = page.getHeight() - 50;
  const yK = page.getHeight() - 20;

  // === HEADER (garis kop) ===
  page.drawLine({
    start: { x: 40, y: yK },
    end: { x: pageWidth - 40, y: yK },
    thickness: 2,
    color: rgb(0, 0, 0),
  });
  page.drawLine({
    start: { x: 40, y: yK - 2 },
    end: { x: pageWidth - 40, y: yK - 2 },
    thickness: 0,
    color: rgb(0, 0, 0),
  });

  // === JUDUL ===
  const headerText = [
    "BERITA ACARA",
    "HASIL REKOMENDASI PENILAIAN",
    "UJI KOMPETENSI KEAHLIAN",
  ];
  headerText.forEach(text => {
    y = drawParagraph(page, text, 40, y, fontBold, fontSizeSmall, "center");
  });

  // === PARAGRAF PEMBUKA ===
  const textParts = [
    { text: "Pada hari ini ", font },
    { text: `${startDay}, `, font: fontBold },
    { text: "tanggal ", font },
    { text: `${startDate} `, font: fontBold },
    { text: "bulan ", font },
    { text: `${startMonth} `, font: fontBold },
    { text: "tahun ", font },
    { text: `${startYear}, `, font: fontBold },
    { text: "jam ", font },
    { text: `${startHour}:${startMinute} `, font: fontBold },
    { text: "sampai dengan jam ", font },
    { text: `${endHour}:${endMinute}, `, font: fontBold },
    { text: "bertempat TUK ", font },
    { text: `${assessment.tuk}, `, font: fontBold },
    { text: "ruang ", font },
    { text: `${assessment.schedule.location}, `, font: fontBold },
    { text: "telah dilaksanakan pemberian rekomendasi penilaian terhadap peserta yang namanya tercantum dibawah ini:", font }
  ];

  y = drawMixedParagraph(page, textParts, 40, y - 12, 12, rgb(0, 0, 0), 460, 16);

  // === TABEL PESERTA ===
  const assessee = assessment.assesses;
  const tableData = (assessee as { name: string; status: string }[]).map(
    (assessee, index) => ({
        no: index + 1,
        name: assessee.name,
        k: assessee.status === "Competent" ? "✓" : "",
        bk: assessee.status === "Not Competent" ? "✓" : "",
    })
  );

  const tableTop = y - 26;
  const rowHeight = 25;
  const colWidths: any = [30, 260, 110, 110];
  const headerColor = rgb(1, 0.95, 0.7);

  // --- Header tabel ---
  let x = 50;

  // Kolom No
  page.drawRectangle({
    x, 
    y: tableTop - rowHeight * 2,
    width: colWidths[0], height: rowHeight * 3,
    color: headerColor, borderColor: rgb(0,0,0), borderWidth: 1
  });
  page.drawText("No", { x: x + 7, y: tableTop - rowHeight + 7, size: fontSizeSmall, font: fontBold });

  x += colWidths[0];

  // Kolom Nama Peserta
  page.drawRectangle({
    x, y: tableTop - rowHeight * 2,
    width: colWidths[1], height: rowHeight * 3,
    color: headerColor, borderColor: rgb(0,0,0), borderWidth: 1
  });
  page.drawText("Nama Peserta", {
    x: x + colWidths[1] / 2 - 47,
    y: tableTop - rowHeight + 7,
    size: fontSizeSmall, font: fontBold
  });

  x += colWidths[1];

  // Kolom Rekomendasi (gabungan K & BK)
  page.drawRectangle({
    x, y: tableTop - rowHeight * 2,
    width: colWidths[2] + colWidths[3], height: rowHeight * 3,
    color: headerColor, borderColor: rgb(0,0,0), borderWidth: 1
  });
  page.drawText("REKOMENDASI", {
    x: x + (colWidths[2] + colWidths[3]) / 2 - 45,
    y: tableTop + 7, size: fontSizeSmall, font: fontBold
  });
  page.drawText("ASISTEN PEMROGRAMAN JUNIOR", {
    x: x + 15, y: tableTop - rowHeight + 7,
    size: fontSizeSmall, font: fontBold
  });

  // Subkolom K
  page.drawRectangle({
    x, y: tableTop - rowHeight * 2,
    width: colWidths[2], height: rowHeight,
    color: headerColor, borderColor: rgb(0,0,0), borderWidth: 1
  });
  page.drawText("K", {
    x: x + colWidths[2] / 2 - 5,
    y: tableTop - rowHeight * 2 + 7,
    size: fontSizeSmall, font: fontBold
  });

  // Subkolom BK
  page.drawRectangle({
    x: x + colWidths[2], y: tableTop - rowHeight * 2,
    width: colWidths[3], height: rowHeight,
    color: headerColor, borderColor: rgb(0,0,0), borderWidth: 1
  });
  page.drawText("BK", {
    x: x + colWidths[2] + colWidths[3] / 2 - 5,
    y: tableTop - rowHeight * 2 + 7,
    size: fontSizeSmall, font: fontBold
  });

  // --- Isi tabel ---
  let currentY = tableTop - rowHeight * 3;

  tableData.forEach(row => {
    let x = 50;

    // No
    page.drawRectangle({ x, y: currentY, width: colWidths[0], height: rowHeight, borderColor: rgb(0,0,0), borderWidth: 1 });
    page.drawText(String(row.no), { x: x + 7, y: currentY + 7, size: fontSizeSmall, font });

    x += colWidths[0];

    // Nama
    page.drawRectangle({ x, y: currentY, width: colWidths[1], height: rowHeight, borderColor: rgb(0,0,0), borderWidth: 1 });
    page.drawText(row.name, { x: x + 5, y: currentY + 7, size: fontSizeSmall, font });

    x += colWidths[1];

    // K
    page.drawRectangle({ x, y: currentY, width: colWidths[2], height: rowHeight, borderColor: rgb(0,0,0), borderWidth: 1 });
    page.drawText(row.k, { x: x + colWidths[2] / 2 - 3, y: currentY + 7, size: fontSizeSmall, font: iconFont });

    x += colWidths[2];

    // BK
    page.drawRectangle({ x, y: currentY, width: colWidths[3], height: rowHeight, borderColor: rgb(0,0,0), borderWidth: 1 });
    page.drawText(row.bk, { x: x + colWidths[3] / 2 - 3, y: currentY + 7, size: fontSizeSmall, font: iconFont });

    currentY -= rowHeight;
  });

  y = currentY - 6;  

  // === CATATAN ===
  drawParagraph(page, "Selama pelaksanaan rekomendasi telah terjadi hal penting sebagai berikut :", 50, y, font, fontSizeSmall);
  y -= 20;

  const boxSize = 12;
  const boxX = 50;

  // Opsi 1
  page.drawRectangle({ x: boxX, y: y - boxSize + 10, width: boxSize, height: boxSize, borderColor: rgb(0,0,0), borderWidth: 1, color: rgb(1,1,1) });
  drawParagraph(page, "Tertib dan lancar", boxX + boxSize + 5, y, font, fontSizeSmall);
  y -= 20;

  // Opsi 2
  page.drawRectangle({ x: boxX, y: y - boxSize + 10, width: boxSize, height: boxSize, borderColor: rgb(0,0,0), borderWidth: 1, color: rgb(1,1,1) });
  drawParagraph(page, "Tertib dan lancar dengan", boxX + boxSize + 5, y, font, fontSizeSmall);
  y -= 20;

  // Catatan tambahan
  drawParagraph(page, "catatan : ...........................................................................................................................................", boxX + boxSize + 5, y, font, fontSizeSmall);
  y -= 20;
  drawParagraph(page, ".............................................................................................................................................................", 50, y, font, fontSizeSmall);

  // === PENUTUP ===
  y -= 20;
  drawParagraph(page, "Demikianlah, berita acara ini dibuat sesuai dengan kejadian yang sebenernya, untuk digunakan sebagaimana mestinya.", 50, y, font, fontSizeSmall);

  // === TANDA TANGAN ===
  y -= 40;
  drawParagraph(page, "Jakarta, 25 Februari 2025", 50, y, font, fontSizeSmall, "right");
  y -= 20;
  drawParagraph(page, assessment.schedule.assessor.full_name, 70, y, font, fontSizeSmall, "right");

  // === QR CODE ===
  const qrData = "https://contoh.com/rekap/123";
  const qrCodeDataURL = await QRCode.toDataURL(qrData, { margin: 1 });
  const base64 = qrCodeDataURL.split(",")[1];
  const qrImageBytes = Uint8Array.from(Buffer.from(base64 ?? "", "base64"));
  const qrImage = await pdfDoc.embedPng(qrImageBytes);

  page.drawImage(qrImage, { x: 465, y: y - 70, width: 65, height: 65 });

  // === SIMPAN PDF ===
  const pdfBytes = await pdfDoc.save();
  await fs.promises.writeFile(path.join(outputDir, "rekapitulasi.pdf"), pdfBytes);

  return pdfBytes;
}
