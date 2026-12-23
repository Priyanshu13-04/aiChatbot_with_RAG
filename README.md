# AI Chatbot with PDF RAG

An AI-powered chatbot built with **Next.js, Node.js, LangChain, and Pinecone** that allows users to interact with AI in two modes: normal AI chat and PDF-based Retrieval-Augmented Generation (RAG).

Upload your own PDF and ask questions about its content. The chatbot retrieves relevant information from the uploaded document and generates context-aware answers using an LLM.

## Features

- **Two Chat Modes:** Switch between Normal AI Chat and PDF RAG Chat.
- **PDF Upload:** Upload PDF documents and process their content.
- **Document-Based Question Answering:** Ask questions and get answers based on the uploaded PDF.
- **RAG Implementation:** Uses embeddings and vector similarity search to retrieve relevant document chunks.
- **Vector Database:** Stores document embeddings in Pinecone.
- **Markdown Responses:** Displays AI responses with formatted text, headings, lists, tables, and code blocks.
- **Responsive UI:** Clean and modern interface with a dark theme.
- **Animated Mode Switch:** Smooth transition between chat modes.

## Tech Stack

**Frontend**
- Next.js
- React.js
- Tailwind CSS
- React Markdown
- Remark GFM

**Backend & AI**
- Node.js
- Express.js (if used in your backend)
- LangChain
- Groq LLM API
- Pinecone Vector Database

## How It Works

### 1. Normal AI Chat
- User enters a question.
- The question is sent to the AI backend.
- The LLM generates a response.
- The answer is displayed in the chat interface.

### 2. PDF RAG Chat
- User uploads a PDF document.
- The backend extracts and processes the PDF text.
- The document is divided into smaller chunks.
- Embeddings are generated for the chunks.
- The embeddings are stored in Pinecone under a document-specific namespace.
- When the user asks a question, relevant chunks are retrieved using similarity search.
- The retrieved context is passed to the LLM to generate a relevant answer.

## Project Structure

```text

rag_chatbot/
│
├── app/
│   ├── api/
│   │   ├── chat/
│   │   └── pdf/
│   │
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.js
│   └── page.js
│
├── lib/
│   ├── ask.js
│   ├── ingest.js
│   ├── llm.js
│   └── pinecone.js
│
├── public/
│   ├── file.svg
│   ├── globe.svg
│   └── window.svg
│
├── create-index.js
├── eslint.config.mjs
├── jsconfig.json
├── next.config.mjs
├── package.json
├── package-lock.json
├── .gitignore
├── AGENTS.md
└── README.md

```


## Environment & Requirements

- Node.js
- npm
- Groq API account
- Pinecone account and configured index



## Learning Outcomes

Through this project, I explored and implemented:

- Retrieval-Augmented Generation (RAG).
- Document loading and text chunking.
- Text embeddings and vector databases.
- Semantic similarity search.
- LangChain integration with LLMs.
- Building AI-powered full-stack applications.

## Author

**Priyanshu**

GitHub: [@Priyanshu13-04](https://github.com/Priyanshu13-04)

---

If you find this project interesting, feel free to explore the repository!
