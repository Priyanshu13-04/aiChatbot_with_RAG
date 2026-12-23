
"use client";

import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Home() {
  const [mode, setMode] = useState("pdf");

  // PDF states
  const [file, setFile] = useState(null);
  const [docId, setDocId] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);

  // Chat states
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Auto-scroll reference
  const messagesEndRef = useRef(null);

  // Automatically scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  // Switch between modes
  function switchMode(nextMode) {
    setMode(nextMode);
    setMessages([]);
    setError("");
    setQuestion("");
  }

  // Handle PDF selection
  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    setError("");

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a valid PDF file.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("PDF size should not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    setDocId("");
    setFileName("");
    setMessages([]);
  }

  // Upload PDF
  async function handleUpload() {
    if (!file) {
      setError("Choose a PDF file first.");
      return;
    }

    setError("");
    setUploading(true);
    setDocId("");
    setFileName("");
    setMessages([]);

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const response = await fetch("/api/pdf/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "PDF upload failed.");
      }

      setDocId(data.docId);
      setFileName(data.fileName || file.name);

    } catch (err) {
      setError(err.message || "Could not upload the PDF.");
    } finally {
      setUploading(false);
    }
  }

  // Send message
  async function handleSend(event) {
    event.preventDefault();

    const cleanQuestion = question.trim();

    if (!cleanQuestion || loading) return;

    if (mode === "pdf" && !docId) {
      setError("Please upload and index a PDF before asking questions.");
      return;
    }

    setError("");
    setQuestion("");

    // Add user's question immediately
    setMessages((old) => [
      ...old,
      { role: "user", content: cleanQuestion },
    ]);

    setLoading(true);

    try {
      const endpoint =
        mode === "pdf" ? "/api/pdf/ask" : "/api/chat";

      const payload =
        mode === "pdf"
          ? { question: cleanQuestion, docId }
          : { question: cleanQuestion };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Request failed.");
      }

      // Add AI response
      setMessages((old) => [
        ...old,
        {
          role: "assistant",
          content: data.answer || "No answer was returned.",
        },
      ]);

    } catch (err) {
      setMessages((old) => [
        ...old,
        {
          role: "assistant",
          content: `Error: ${err.message || "Request failed."}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#090909] text-white">

      {/* Navbar */}
      <nav className="shrink-0 flex justify-between items-center px-6 md:px-12 py-5 border-b border-amber-500/30">

        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-black text-xl font-bold">
            AI
          </div>

          <div>
            <h1 className="text-xl font-semibold">
              PDF RAG Bot
            </h1>

            <p className="text-xs text-gray-500">
              Your intelligent assistant
            </p>
          </div>

        </div>

        {/* Mode Switch */}
        <div className="relative flex items-center gap-1 border border-amber-400/30 rounded-full p-1.5 bg-[#111]">

          {/* Sliding animated background */}
          <div
            className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-full bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.2)] transition-all duration-500 ease-in-out ${
              mode === "normal"
                ? "left-1.5"
                : "left-[calc(50%+0px)]"
            }`}
          />

          {/* Normal AI */}
          <button
            onClick={() => switchMode("normal")}
            className={`relative z-10 px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
              mode === "normal"
                ? "text-black"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Normal AI
          </button>

          {/* RAG PDF */}
          <button
            onClick={() => switchMode("pdf")}
            className={`relative z-10 px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
              mode === "pdf"
                ? "text-black"
                : "text-gray-400 hover:text-white"
            }`}
          >
            RAG PDF
          </button>

        </div>

      </nav>

      {/* Main Body */}
      <div className="flex flex-1 min-h-0 overflow-hidden flex-col md:flex-row">

        {/* Left Sidebar */}
        <aside className="w-full md:w-[320px] shrink-0 min-h-0 overflow-y-auto md:overflow-hidden border-b md:border-b-0 md:border-r border-white/10 p-6 flex flex-col">

          {mode === "pdf" ? (

            <>

              <div>
                <h2 className="text-lg font-semibold">
                  Your Documents
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Upload a PDF to start chatting
                </p>
              </div>

              {/* Upload Section */}
              <div className="mt-8 border border-dashed border-amber-400/50 rounded-2xl p-6 flex flex-col items-center text-center bg-amber-400/[0.03]">

                <div className="w-14 h-14 rounded-xl bg-amber-400/10 flex items-center justify-center text-amber-400 text-3xl">
                  ↑
                </div>

                <h3 className="font-medium mt-4">
                  Upload your PDF
                </h3>

                <p className="text-xs text-gray-500 mt-2 leading-5">
                  Select a PDF document to generate embeddings and ask questions.
                </p>

                <input
                  id="pdf-upload"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <label
                  htmlFor="pdf-upload"
                  className="mt-5 w-full border border-amber-400/50 hover:bg-amber-400/10 text-amber-400 font-semibold py-3 rounded-xl cursor-pointer transition text-sm"
                >
                  Choose PDF
                </label>

                {file && (
                  <p className="text-xs text-gray-400 mt-3 break-all">
                    Selected: {file.name}
                  </p>
                )}

                <button
                  onClick={handleUpload}
                  disabled={!file || uploading}
                  className="mt-3 w-full bg-amber-400 hover:bg-amber-300 text-black font-semibold py-3 rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                >
                  {uploading
                    ? "Uploading and indexing..."
                    : "Upload PDF"}
                </button>

                <p className="text-xs text-gray-600 mt-3">
                  PDF files only · Max 10 MB
                </p>

              </div>

              {/* Uploaded Document */}
              <div className="mt-8">

                <h3 className="text-sm font-semibold text-gray-400 mb-4">
                  CURRENT DOCUMENT
                </h3>

                {docId ? (

                  <div className="border border-emerald-500/30 bg-[#111] rounded-xl p-4 flex items-center gap-3">

                    <div className="w-11 h-11 shrink-0 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400 text-xs font-bold">
                      PDF
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {fileName}
                      </p>

                      <p className="text-xs text-emerald-400 mt-1">
                        ✓ Ready to chat
                      </p>
                    </div>

                    <span className="w-2 h-2 rounded-full bg-green-400 shrink-0"></span>

                  </div>

                ) : (

                  <div className="border border-white/10 bg-[#111] rounded-xl p-4 text-center">
                    <p className="text-sm text-gray-500">
                      No document uploaded
                    </p>
                  </div>

                )}

              </div>

            </>

          ) : (

            /* Normal AI Sidebar */
            <div>

              <h2 className="text-lg font-semibold">
                Normal AI Chat
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Chat without uploading documents.
              </p>

              <div className="mt-8 border border-amber-400/20 bg-amber-400/[0.03] rounded-2xl p-5">

                <div className="text-3xl text-amber-400 mb-4">
                  ✦
                </div>

                <h3 className="font-medium">
                  General AI Assistant
                </h3>

                <p className="text-xs text-gray-500 mt-2 leading-6">
                  Ask questions, learn new concepts, generate ideas and get help with everyday tasks.
                </p>

              </div>

              <div className="mt-8">
                <h3 className="text-xs font-semibold text-gray-500">
                  FEATURES
                </h3>

                <div className="mt-4 space-y-4 text-sm text-gray-400">
                  <p>✦ General conversations</p>
                  <p>✦ Coding assistance</p>
                  <p>✦ Learning and explanations</p>
                  <p>✦ Creative ideas</p>
                </div>
              </div>

            </div>

          )}

        </aside>

        {/* Right Chat Section */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">

          {/* Chat Header */}
          <div className="shrink-0 px-6 md:px-10 py-5 border-b border-white/10 flex justify-between items-center">

            <div>
              <h2 className="font-semibold text-lg">
                {mode === "pdf" ? "PDF Assistant" : "AI Assistant"}
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                {mode === "pdf"
                  ? "Ask anything about your uploaded document"
                  : "Ask anything and get intelligent responses"}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-green-400 bg-green-400/10 px-3 py-2 rounded-full">
              <span className="w-2 h-2 rounded-full bg-green-400"></span>
              Online
            </div>

          </div>

          {/* Chat Messages - Only this section scrolls */}
          <div className="flex-1 min-h-0 p-5 md:p-10 overflow-y-auto overscroll-contain">

            <div className="max-w-4xl mx-auto">

              {/* Empty Chat */}
              {messages.length === 0 && (

                <div className="flex flex-col items-center text-center mt-10 mb-10">

                  <div className="w-16 h-16 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-3xl text-amber-400 mb-5">
                    ✦
                  </div>

                  <h2 className="text-2xl font-semibold">
                    {mode === "pdf"
                      ? "What would you like to know?"
                      : "How can I help you today?"}
                  </h2>

                  <p className="text-sm text-gray-500 mt-3 max-w-md leading-6">
                    {mode === "pdf"
                      ? "Upload a document and ask questions about its content using Retrieval Augmented Generation."
                      : "Start a conversation. Ask questions, explore ideas or get help with coding and learning."}
                  </p>

                  {mode === "pdf" && !docId && (
                    <p className="text-xs text-amber-400 mt-6">
                      Upload a PDF from the left sidebar to get started.
                    </p>
                  )}

                </div>

              )}

              {/* Messages */}
              {messages.map((message, index) => (

                <div
                  key={index}
                  className={`flex gap-3 mb-7 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  {message.role === "assistant" && (
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                      ✦
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] min-w-0 ${
                      message.role === "user" ? "order-first" : ""
                    }`}
                  >

                    <p
                      className={`text-xs mb-2 font-medium ${
                        message.role === "user"
                          ? "text-right text-gray-500"
                          : "text-amber-400"
                      }`}
                    >
                      {message.role === "user" ? "YOU" : "AI ASSISTANT"}
                    </p>

                    <div
                      className={`rounded-2xl p-4 text-sm leading-7 break-words ${
                        message.role === "user"
                          ? "bg-amber-400 text-black rounded-br-sm"
                          : "bg-[#141414] border border-white/10 text-gray-300 rounded-tl-sm"
                      }`}
                    >

                      {message.role === "assistant" ? (

                        <div className="[&_p]:mb-3 [&_p:last-child]:mb-0 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_strong]:text-white [&_a]:text-amber-400 [&_a]:underline [&_pre]:overflow-x-auto [&_pre]:bg-black [&_pre]:rounded-lg [&_pre]:p-3 [&_code]:text-amber-300 [&_blockquote]:border-l-2 [&_blockquote]:border-amber-400 [&_blockquote]:pl-3 [&_table]:w-full [&_table]:text-left [&_table]:border-collapse [&_th]:border [&_th]:border-white/20 [&_td]:border [&_td]:border-white/20 [&_th]:p-2 [&_td]:p-2">

                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.content}
                          </ReactMarkdown>

                        </div>

                      ) : (
                        message.content
                      )}

                    </div>

                  </div>

                </div>

              ))}

              {/* Loading Indicator */}
              {loading && (
                <div className="flex items-center gap-3 mb-6">

                  <div className="w-9 h-9 shrink-0 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                    ✦
                  </div>

                  <div className="bg-[#141414] border border-white/10 rounded-xl px-5 py-3">
                    <p className="text-sm text-gray-400 animate-pulse">
                      AI is thinking...
                    </p>
                  </div>

                </div>
              )}

              {/* Auto-scroll target */}
              <div ref={messagesEndRef} />

            </div>

          </div>

          {/* Error Message */}
          {error && (
            <div className="shrink-0 px-5 md:px-10">
              <div
                role="alert"
                className="max-w-4xl mx-auto mb-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
              >
                {error}
              </div>
            </div>
          )}

          {/* Chat Input */}
          <div className="shrink-0 border-t border-white/10 p-5 md:px-10 md:py-3">

            <div className="max-w-4xl mx-auto">

              <form
                onSubmit={handleSend}
                className="flex items-center gap-3 bg-[#141414] border border-white/15 focus-within:border-amber-400/60 rounded-2xl p-2 pl-5 transition"
              >

                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={
                    mode === "pdf"
                      ? "Ask anything about your PDF..."
                      : "Ask anything..."
                  }
                  disabled={loading}
                  className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-gray-600 min-w-0 py-3 disabled:opacity-50"
                />

                <button
                  type="submit"
                  disabled={
                    loading ||
                    !question.trim() ||
                    (mode === "pdf" && !docId)
                  }
                  className="bg-amber-400 hover:bg-amber-300 text-black rounded-xl px-5 py-3 font-semibold text-sm transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading ? "..." : "Send"}
                </button>

              </form>

              <p className="text-center text-[11px] text-gray-600 mt-3">
                {mode === "pdf"
                  ? "Answers are generated using your uploaded PDF."
                  : "AI can make mistakes. Verify important information."}
              </p>

            </div>

          </div>

        </main>

      </div>

    </div>
  );
}
