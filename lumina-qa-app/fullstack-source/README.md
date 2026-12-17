# Lumina Q&A

Live web-grounded Q&A, comprehensive URL analysis, direct visual image responses, and document Q&A (PDF, DOCX, TXT, MD).

## Features

- **Live Web Answers**: Uses Gemini with live Google Search grounding to answer any question with up-to-date facts, structured detail, and clickable verified sources.
- **Deep URL Inspector**: Paste any public URL to get a complete breakdown — purpose, key details, offerings/highlights, structure, insights, and citations.
- **Direct Visual Images**: Ask for any image (real-world photograph or custom diagram/illustration) and receive the actual image directly in chat with PNG download and lightbox preview — never just a link.
- **Document Q&A**: Upload PDF, DOCX, TXT, or Markdown files to index passages and ask detailed questions grounded in your documents.
- **One-Click ZIP Export**: Download the complete source code package directly from the app.

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your `GEMINI_API_KEY`:
   ```bash
   cp .env.example .env
   ```
3. Start the full-stack server on port 3000:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.
