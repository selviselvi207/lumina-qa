✨ Lumina Q&A – AI-Powered Research Assistant

Lumina Q&A is an AI-powered knowledge and research assistant designed to provide intelligent answers, analyze website URLs, answer questions from uploaded documents, and generate visual images.

Built using modern web technologies and powered by Google Gemini AI, Lumina Q&A combines real-time web search, document intelligence, and AI-powered visual generation in one application.

🚀 Features
1. Smart AI Question Answering
Ask questions using natural language.
Get detailed and structured responses.
Live Google Search grounding for current information.
Context-aware follow-up conversations.
2. URL Inspector
Analyze publicly accessible website URLs.
Extract important information from webpages.
Generate comprehensive website summaries.
Provide key insights and relevant source citations.
3. Document Q&A
Upload PDF, DOCX, TXT, and Markdown files.
Extract and process document content.
Ask questions based on uploaded documents.
Receive answers grounded in relevant document passages.
4. AI Image Studio
Generate AI-powered visual images.
Support for photographic and illustration styles.
Preview generated images.
Download images in PNG format.
5. Additional Features
Interactive chat interface.
Conversation history.
Markdown-formatted responses.
Source citations and clickable references.
Export the application source as a ZIP archive.
Responsive user interface.
🛠️ Technologies Used
Frontend
React.js
TypeScript
Vite
Tailwind CSS
Lucide React
Backend
Node.js
Express.js
TypeScript
AI Integration
Google Gemini API
Google Search Grounding
URL Context
Document Processing
PDF.js
Mammoth.js
JavaScript document processing
📂 Project Structure
text
lumina-qa-app/
│
├── index.html
├── HOW-TO-OPEN.txt
│
└── fullstack-source/
    ├── src/
    │   ├── components/
    │   ├── utils/
    │   ├── App.tsx
    │   ├── main.tsx
    │   ├── types.ts
    │   └── index.css
    │
    ├── server/
    │   ├── gemini.ts
    │   ├── imageEngine.ts
    │   ├── urlSafety.ts
    │   ├── standaloneHtml.ts
    │   └── zipExport.ts
    │
    ├── server.ts
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── .env.example
    └── README.md

⚙️ Installation and Setup
Prerequisites
Node.js
npm
Google Gemini API Key
VS Code (recommended)
Step 1: Clone the Repository
bash
git clone https://github.com/selviselvi207/lumina-qa.git

Step 2: Navigate to the Project
bash
cd lumina-qa/fullstack-source

Step 3: Install Dependencies
bash
npm install

Step 4: Configure Environment Variables

Create a .env file in the fullstack-source directory.

Add your Gemini API key:

env
GEMINI_API_KEY=your_gemini_api_key


Get your API key from Google AI Studio:

https://aistudio.google.com/apikey

Step 5: Start the Application
bash
npm run dev

Step 6: Open in Browser
text
http://localhost:3000

🔐 Environment Variables
Variable	Description
GEMINI_API_KEY	Google Gemini API authentication key
PORT	Server port (default: 3000)

Important: Never upload your .env file or expose your API key on GitHub.

🎯 Project Objective

The main objective of Lumina Q&A is to develop an intelligent research assistant that simplifies information discovery through AI-powered question answering, website analysis, document understanding, and visual content generation.

🔮 Future Enhancements
Voice-based question answering.
Advanced multilingual support.
Improved document retrieval.
User authentication and personalized workspaces.
Enhanced conversation management.
👩‍💻 Author

Chithirai Selvi. R

GitHub: @selviselvi207
GitHub Profile: https://github.com/selviselvi207
📜 License

This project is intended for educational and development purposes.
