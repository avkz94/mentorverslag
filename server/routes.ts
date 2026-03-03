import type { Express } from "express";
import { createServer, type Server } from "http";
import PDFDocument from "pdfkit";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { mentorritFormSchema } from "@shared/schema";

function resolveLogoPath(): string {
  const candidates = [
    path.join(process.cwd(), "server", "dhl-logo.png"),
    path.join(process.cwd(), "dist", "dhl-logo.png"),
  ];
  try {
    const dir = typeof __dirname !== "undefined" ? __dirname : path.dirname(fileURLToPath(import.meta.url));
    candidates.unshift(path.join(dir, "dhl-logo.png"));
  } catch {}
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0];
}

const DHL_LOGO_PATH = resolveLogoPath();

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
        margins: { top: 56, bottom: 30, left: 56, right: 56 },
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

      doc.image(DHL_LOGO_PATH, 56, 10, { width: 100 });

      const headerTitle = data.naamChauffeur?.trim()
        ? `Mentorritverslag - ${data.naamChauffeur.trim()}`
        : "Mentorritverslag";
      doc.fontSize(18).font("Helvetica-Bold").fillColor("#D40511");
      doc.text(headerTitle, 170, 22, { width: pageWidth - 120, align: "right" });

      doc.y = 76;

      doc.fontSize(13).font("Helvetica").fillColor("#333333");
      doc.text(`Datum: ${formatDate()}`, 56, doc.y, { width: pageWidth });

      if (data.naamMentor) {
        doc.text(`Mentor: ${data.naamMentor}`, 56, doc.y, { width: pageWidth });
      }
      if (data.ritnummer) {
        doc.text(`Ritnummer: ${data.ritnummer}`, 56, doc.y, { width: pageWidth });
      }

      doc.moveDown(0.4);

      doc.moveTo(56, doc.y).lineTo(56 + pageWidth, doc.y).strokeColor("#DDDDDD").lineWidth(0.5).stroke();
      doc.moveDown(0.3);

      for (const section of SECTIONS) {
        const value = data[section.key as keyof typeof data] || "";

        if (doc.y > doc.page.height - 80) {
          doc.addPage();
        }

        doc.rect(56, doc.y, pageWidth, 22).fill("#F5F5F5");
        doc.rect(56, doc.y, 3, 22).fill("#D40511");

        doc.fontSize(14).font("Helvetica-Bold").fillColor("#1A1A1A");
        doc.text(section.label, 64, doc.y + 4, { width: pageWidth - 8 });

        doc.moveDown(0.3);

        doc.fontSize(13).font("Helvetica").fillColor("#333333");
        const textContent = value.trim() || "(geen)";
        doc.text(textContent, 56, doc.y, {
          width: pageWidth,
          lineGap: 2,
        });

        doc.moveDown(0.4);
      }

      const footerY = doc.page.height - 30;
      const savedY = doc.y;
      doc.page.margins.bottom = 0;
      doc.fontSize(7).font("Helvetica").fillColor("#999999");
      doc.text("DHL Mentorritverslag - Vertrouwelijk", 56, footerY, {
        width: pageWidth,
        align: "center",
        lineBreak: false,
      });
      doc.page.margins.bottom = 30;
      doc.y = savedY;

      doc.end();
    } catch (error) {
      console.error("PDF generation error:", error);
      res.status(500).json({ error: "PDF generatie mislukt" });
    }
  });

  return httpServer;
}
