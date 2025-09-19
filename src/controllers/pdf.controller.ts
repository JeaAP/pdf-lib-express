import { Request, Response } from "express";
import { generatePDF, modifyPDF, generateRecaptPDF } from "../services/pdf.service";

export async function generatePDFController(req: Request, res: Response) {
  try {
    const pdfBytes = await generatePDF();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=output.pdf");
    res.send(pdfBytes);
  } catch (err) {
    console.error("❌ Error generate PDF:", err);
    res.status(500).json({ message: "Failed to generate PDF" });
  }
}

export async function modifyPDFController(req: Request, res: Response) {
  try {
    const { assesseeName, assessorName, date } = req.body;
    if(!assesseeName || !assessorName || !date) {
      return res.status(400).json({ message: "Bad request, namaSesi, namaAseor, and tanggal are required" });
    }

    await modifyPDF(req, res);
  } catch (err) {
    console.error("❌ Error modify PDF:", err);
    res.status(500).json({ message: "Failed to modify PDF" });
  }
}

export async function exportRecapt(req: Request, res: Response) {
  try {
    const pdfBytes = await generateRecaptPDF();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=rekapitulasi.pdf"
    );
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    console.error(err);
    res.status(500).send("Gagal generate PDF");
  }
}
