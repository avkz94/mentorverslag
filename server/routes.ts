import type { Express } from "express";
import { createServer, type Server } from "http";
import PDFDocument from "pdfkit";
import { mentorritFormSchema } from "@shared/schema";

const SECTIONS = [
  { key: "inladen", label: "Inladen" },
  { key: "rijdenvaardigheid", label: "Rijdenvaardigheid" },
  { key: "navigeren", label: "Navigeren" },
  { key: "bezorgen", label: "Bezorgen" },
  { key: "aandachtspunten", label: "Aandachtspunten" },
  { key: "feedbackMentor", label: "Feedback mentor" },
  { key: "extra", label: "Extra" },
] as const;

function formatDate(): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("nl-NL", {
    timeZone: "Europe/Amsterdam",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return formatter.format(now);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/generate", (req, res) => {
    try {
      const parsed = mentorritFormSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Ongeldige invoer" });
        return;
      }
      const data = parsed.data;

      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 56, bottom: 56, left: 56, right: 56 },
        bufferPages: true,
        autoFirstPage: true,
        info: {
          Title: "DHL Mentorrit Verslag",
          Author: data.naamMentor || "DHL Mentor",
        },
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'inline; filename="DHL_Mentorrit_Verslag.pdf"');

      doc.pipe(res);

      const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

      doc.rect(0, 0, doc.page.width, 60).fill("#FFCC00");
      doc.rect(0, 60, doc.page.width, 3).fill("#D40511");

      doc.fontSize(20).font("Helvetica-Bold").fillColor("#D40511");
      doc.text("DHL Mentorrit Verslag", 56, 20, { width: pageWidth });

      doc.y = 76;

      doc.fontSize(9).font("Helvetica").fillColor("#333333");
      doc.text(`Datum: ${formatDate()}`, 56, doc.y, { width: pageWidth });

      if (data.naamMentor) {
        doc.text(`Mentor: ${data.naamMentor}`, 56, doc.y, { width: pageWidth });
      }
      if (data.naamChauffeur) {
        doc.text(`Chauffeur: ${data.naamChauffeur}`, 56, doc.y, { width: pageWidth });
      }

      doc.moveDown(0.6);

      doc.moveTo(56, doc.y).lineTo(56 + pageWidth, doc.y).strokeColor("#DDDDDD").lineWidth(0.5).stroke();
      doc.moveDown(0.5);

      for (const section of SECTIONS) {
        const value = data[section.key as keyof typeof data] || "";

        doc.rect(56, doc.y, pageWidth, 18).fill("#F5F5F5");
        doc.rect(56, doc.y, 3, 18).fill("#D40511");

        doc.fontSize(10).font("Helvetica-Bold").fillColor("#1A1A1A");
        doc.text(section.label, 64, doc.y + 4, { width: pageWidth - 8 });

        doc.moveDown(0.5);

        doc.fontSize(9).font("Helvetica").fillColor("#333333");
        const textContent = value.trim() || "(geen)";
        doc.text(textContent, 56, doc.y, {
          width: pageWidth,
          lineGap: 2,
        });

        doc.moveDown(0.6);
      }

      const page = doc.bufferedPageRange();
      doc.switchToPage(page.start);

      doc.save();
      doc.fontSize(7).font("Helvetica").fillColor("#999999");
      doc.text("DHL Mentorrit Verslag - Vertrouwelijk", 56, doc.page.height - 36, {
        width: pageWidth,
        align: "center",
        lineBreak: false,
      });
      doc.restore();

      doc.flushPages();
      doc.end();
    } catch (error) {
      console.error("PDF generation error:", error);
      res.status(500).json({ error: "PDF generatie mislukt" });
    }
  });

  return httpServer;
}
