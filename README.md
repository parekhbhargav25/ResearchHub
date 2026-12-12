# ResearchHub

**An AI-powered research paper assistant that makes reading, understanding, and analyzing academic papers easier.**

ResearchHub is a web application designed to simplify the research process. It allows users to upload academic papers, read PDFs, ask questions about their content, and get AI-generated explanations.

The goal is to build a workspace where researchers and students can understand individual papers, compare research findings, organize notes, and discover insights without constantly switching between tools.

> 🚧 **Status: In Development** — ResearchHub is actively being built. Features and documentation will be updated as development progresses.

## Features

### Currently Implemented

- **Paper Library** – Upload, search, and manage research papers.
- **PDF Reader** – Read academic PDFs directly inside the application, with page navigation and zoom controls.
- **PDF Text Extraction** – Extract text from PDFs while preserving page numbers.
- **AI Research Assistant** – Ask questions about uploaded research papers and receive AI-generated responses.
- **Streaming Responses** – Receive AI answers as they are generated.
- **Markdown Support** – Display structured answers, code blocks, tables, and mathematical expressions.
- **Conversation History** – Automatically save and restore conversations for individual papers.
- **Persistent Storage** – Store uploaded PDFs locally using IndexedDB and synchronize paper metadata with Supabase.
- **Embedding Generation** – Generate vector embeddings for extracted paper sections using OpenAI.

### In Progress

- [ ] Semantic search using Supabase pgvector.
- [ ] Retrieval-Augmented Generation (RAG) for context-aware answers.
- [ ] Source references with page numbers in AI responses.
- [ ] AI-generated paper summaries.
- [ ] Compare multiple research papers.
- [ ] Research notes and annotations.
- [ ] Improved paper organization and search.

### Planned

- [ ] OCR support for scanned PDFs.
- [ ] Research collections and folders.
- [ ] Research insights and knowledge discovery.
- [ ] User authentication and cloud-based paper storage.

## Tech Stack

| Category       | Technologies                  |
| -------------- | ----------------------------- |
| Frontend       | Next.js, React, TypeScript    |
| Styling        | Tailwind CSS, shadcn/ui       |
| PDF Processing | React PDF, PDF.js             |
| Local Storage  | IndexedDB, idb                |
| Backend        | Next.js API Routes            |
| Database       | Supabase, PostgreSQL          |
| Vector Search  | pgvector                      |
| AI             | OpenAI API                    |
| Embeddings     | OpenAI text-embedding-3-small |
| Markdown       | React Markdown, KaTeX         |

## Architecture

ResearchHub uses a combination of local browser storage and cloud database services.

### Current Paper Upload Pipeline

1. Upload a PDF through the Paper Library.
2. Save the original PDF in browser IndexedDB.
3. Store paper metadata in Supabase.
4. Extract text from the PDF using PDF.js.
5. Split the extracted text into smaller chunks.
6. Generate vector embeddings using OpenAI.
7. Store the chunks and embeddings in Supabase PostgreSQL.

### Planned AI Retrieval Pipeline

1. Receive a user's question.
2. Generate an embedding for the question.
3. Search for semantically relevant paper chunks using pgvector.
4. Send the retrieved context to the OpenAI model.
5. Generate an answer grounded in the relevant paper sections.

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- An OpenAI API key
- A Supabase project with the pgvector extension enabled

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd researchhub
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
OPENAI_API_KEY=

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
```

Add your own credentials. Never commit `.env.local` or expose your Supabase secret key.

### 4. Set up Supabase

Create a Supabase project and enable the `vector` extension.

The application currently uses two database tables:

- `papers` – Stores research paper metadata.
- `paper_chunks` – Stores extracted text, page numbers, and vector embeddings.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   └── papers/
│   ├── papers/
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── dashboard/
│   ├── layout/
│   └── papers/
│
└── lib/
    ├── supabase/
    ├── db.ts
    ├── embeddings.ts
    ├── pdf-extractor.ts
    └── text-chunker.ts
```

## Development Roadmap

- [x] Application foundation and navigation
- [x] Paper library and PDF uploads
- [x] In-browser PDF reader
- [x] PDF text extraction
- [x] OpenAI integration
- [x] Streaming AI chat
- [x] Markdown and mathematical formatting
- [x] Persistent conversation history
- [x] Supabase database integration
- [x] Text chunking
- [x] Embedding generation
- [ ] Automated PDF-to-embedding pipeline verification
- [ ] Semantic search with pgvector
- [ ] RAG-powered research assistant
- [ ] Paper summaries and comparison
- [ ] Notes and annotations

## Project Goals

The long-term vision is to create a research workspace that helps people:

- Understand complex academic papers more efficiently.
- Discover connections between different research papers.
- Compare methodologies, findings, and conclusions.
- Organize research and preserve important insights.
- Spend less time searching through papers and more time learning and discovering.

---

**ResearchHub is a work in progress. More features and improvements are coming.**
