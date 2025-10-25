"use client";

import { useState } from "react";
import { Send, Loader, MessageSquare, Code, GitBranch } from "lucide-react";

export default function RepoQA() {
  const [repoUrl, setRepoUrl] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [contextChunks, setContextChunks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);

  // Process repo first
  const handleProcessRepo = async () => {
    if (!repoUrl) return alert("Please enter a repo URL.");
    setProcessing(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/graph-rag/process-repo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo_url: repoUrl }),
      });
      const data = await res.json();
      alert(data.status || "Repo processed!");
      setProcessed(true);
    } catch (err) {
      console.error("Error processing repo:", err);
      alert("Failed to process repo.");
    } finally {
      setProcessing(false);
    }
  };

  // Ask question
  const handleAsk = async () => {
    if (!question || !repoUrl) return alert("Please enter both repo URL and question.");
    setLoading(true);
    setAnswer("");
    setContextChunks([]);

    try {
      const res = await fetch("http://127.0.0.1:8000/graph-rag/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: question, top_k: 5 })

      });

      const data = await res.json();
      setAnswer(data.response || "No answer received.");
      setContextChunks(data.context_chunks || []);
    } catch (err) {
      console.error("Error asking question:", err);
      alert("Something went wrong while processing your query.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-6 py-12">
      <div className="max-w-3xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Repository Q/A
          </h1>
          <p className="text-slate-400">
            Process your repo first, then ask questions about it.
          </p>
        </div>

        {/* Repo URL Input */}
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            placeholder="Enter GitHub repo URL"
            value={repoUrl}
            onChange={(e) => {
              setRepoUrl(e.target.value);
              setProcessed(false);       // reset processed whenever URL changes
              setAnswer("");              // optional: clear previous answer
              setContextChunks([]);       // optional: clear previous context
            }}
            className="flex-1 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300"
          />
          <button
            onClick={handleProcessRepo}
            disabled={processing}
            className="px-5 py-3 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 disabled:opacity-50"
          >
            {processing ? <Loader className="animate-spin" size={18} /> : <GitBranch size={18} />}
            Process Repo
          </button>
        </div>

        {/* Q/A Section */}
        {processed && (
          <>
            <div className="flex gap-3 mb-4">
              <input
                type="text"
                placeholder="Ask a question about the repo..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300"
                onKeyPress={(e) => e.key === "Enter" && handleAsk()}
              />
              <button
                onClick={handleAsk}
                disabled={loading}
                className="px-5 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 disabled:opacity-50"
              >
                {loading ? <Loader className="animate-spin" size={18} /> : <Send size={18} />}
                Ask
              </button>
            </div>

            {/* Answer */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 shadow-lg mb-4">
              {loading ? (
                <div className="flex items-center justify-center text-slate-400">
                  <Loader className="animate-spin mr-2" size={20} /> Getting your answer...
                </div>
              ) : answer ? (
                <div>
                  <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
                    <MessageSquare size={20} className="text-cyan-400" /> Answer:
                  </h2>
                  <p className="text-slate-300 whitespace-pre-wrap">{answer}</p>
                </div>
              ) : (
                <p className="text-slate-500 text-center">Your answer will appear here.</p>
              )}
            </div>

            {/* Context Chunks */}
            {contextChunks.length > 0 && (
              <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 shadow-lg">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Code size={20} className="text-blue-400" /> Context Used
                </h2>
                <ul className="space-y-3 text-slate-400 text-sm">
                  {contextChunks.map((chunk, i) => (
                    <li key={i} className="bg-slate-800/40 rounded-lg p-3 border border-slate-700">
                      <strong>{chunk.fn || "Unnamed Function"}</strong> — {chunk.file}
                      <pre className="text-xs text-slate-300 mt-2 whitespace-pre-wrap">
                        {chunk.code.slice(0, 300)}...
                      </pre>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
