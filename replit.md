# DHL Mentorrit Verslag

## Overview
A web application for DHL mentors to fill in a report after a mentor ride. The app generates a professionally formatted PDF with DHL branding that can be previewed and downloaded.

## Architecture
- **Frontend**: React + TypeScript with Tailwind CSS, DHL-branded theme (yellow/red/black)
- **Backend**: Express.js with PDFKit for PDF generation
- **No database**: Simple form → PDF generation, no data persistence needed

## Key Files
- `client/src/pages/home.tsx` - Main form page with 7 textarea fields + 2 name fields
- `server/routes.ts` - POST /api/generate endpoint that creates PDF with PDFKit
- `shared/schema.ts` - Zod schema for form validation
- `client/src/index.css` - DHL-themed color variables

## Features
- 7 description fields: Inladen, Rijdenvaardigheid, Navigeren, Bezorgen, Aandachtspunten, Feedback mentor, Extra
- Optional name fields for mentor and chauffeur
- PDF generation with DHL branding (yellow header, red accents)
- Live PDF preview in iframe
- PDF download functionality
- Form reset button
- Automatic date/time in PDF
- Responsive layout (side-by-side on desktop, stacked on mobile)

## DHL Brand Colors
- Yellow: #FFCC00 (primary brand)
- Red: #D40511 (accent/CTA)
- Black/Dark: #1A1A1A (text)
