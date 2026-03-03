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
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${day}-${month}-${year} ${hours}:${minutes}`;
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
        info: {
          Title: "DHL Mentorrit Verslag",
          Author: data.naamMentor || "DHL Mentor",
        },
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'inline; filename="DHL_Mentorrit_Verslag.pdf"');

      doc.pipe(res);

      const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

      doc.rect(0, 0, doc.page.width, 80).fill("#FFCC00");
      doc.rect(0, 80, doc.page.width, 4).fill("#D40511");

      doc.fontSize(24).font("Helvetica-Bold").fillColor("#D40511");
      doc.text("DHL Mentorrit Verslag", 56, 28, { width: pageWidth });

      doc.moveDown(0.5);
      doc.y = 100;

      doc.fontSize(10).font("Helvetica").fillColor("#333333");
      doc.text(`Datum: ${formatDate()}`, 56, doc.y, { width: pageWidth });

      if (data.naamMentor) {
        doc.text(`Mentor: ${data.naamMentor}`, 56, doc.y, { width: pageWidth });
      }
      if (data.naamChauffeur) {
        doc.text(`Chauffeur: ${data.naamChauffeur}`, 56, doc.y, { width: pageWidth });
      }

      doc.moveDown(1);

      doc.moveTo(56, doc.y).lineTo(56 + pageWidth, doc.y).strokeColor("#DDDDDD").lineWidth(1).stroke();
      doc.moveDown(0.8);

      for (const section of SECTIONS) {
        const value = data[section.key as keyof typeof data] || "";

        if (doc.y > doc.page.height - 120) {
          doc.addPage();
        }

        doc.rect(56, doc.y, pageWidth, 24).fill("#F5F5F5");
        doc.rect(56, doc.y, 3, 24).fill("#D40511");

        doc.fontSize(12).font("Helvetica-Bold").fillColor("#1A1A1A");
        doc.text(section.label, 66, doc.y + 6, { width: pageWidth - 10 });

        doc.moveDown(0.3);

        doc.fontSize(11).font("Helvetica").fillColor("#333333");
        const textContent = value.trim() || "(geen)";
        doc.text(textContent, 56, doc.y, {
          width: pageWidth,
          lineGap: 3,
        });

        doc.moveDown(1);
      }

      const bottomY = doc.page.height - 40;
      doc.fontSize(8).font("Helvetica").fillColor("#999999");
      doc.text("DHL Mentorrit Verslag - Vertrouwelijk", 56, bottomY, {
        width: pageWidth,
        align: "center",
      });

      doc.end();
    } catch (error) {
      console.error("PDF generation error:", error);
      res.status(500).json({ error: "PDF generatie mislukt" });
    }
  });

  return httpServer;
}
