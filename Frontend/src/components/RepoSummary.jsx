import { useState, useEffect } from "react";

export default function RepoSummary({ defaultUrl }) {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Automatically call API when defaultUrl is passed
  useEffect(() => {
    const handleAnalyze = async (url) => {
      if (!url) return;
      setLoading(true);
      setError("");
      setSummary("");

      try {
        const response = await fetch("http://127.0.0.1:8000/summary_repo/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ repo_url: url }),
        });

        if (!response.ok) throw new Error("Failed to fetch summary");
        const data = await response.json();
        setSummary(data.summary);
      } catch (err) {
        console.error(err);
        setError("Something went wrong while fetching repo summary.");
      } finally {
        setLoading(false);
      }
    };

    handleAnalyze(defaultUrl);
  }, [defaultUrl]);

  return (
    <div className="min-h-screen bg-[#0f172a] text-gray-200 flex flex-col items-center px-6 py-8 font-inter">
      <div className="w-full max-w-3xl bg-gray-800/70 rounded-2xl shadow-lg border border-gray-700 p-6 backdrop-blur">
    
        {loading && (
          <p className="text-cyan-400 text-center animate-pulse">
            Analyzing repository...
          </p>
        )}

        {error && (
          <p className="text-red-400 text-sm mb-4 text-center">{error}</p>
        )}

        {summary && (
          <div className="bg-gray-900/80 border border-gray-700 rounded-xl p-5 overflow-y-auto max-h-[70vh] text-gray-100">
            <MarkdownRenderer content={summary} />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * MarkdownRenderer
 * - Removes markdown symbols like *, **, _, etc.
 * - Displays structured headings, lists, and clean text
 */
function MarkdownRenderer({ content }) {
  // Helper to clean markdown symbols
  const cleanText = (text) =>
    text
      .replace(/\\/g, "") // remove double asterisks (bold)
      .replace(/\*/g, "") // remove single asterisks (italic/bullets)
      .replace(/_/g, "") // remove underscores
      .replace(/`/g, "") // remove backticks
      .replace(/^#+\s/, ""); // remove heading hashes

  return (
    <div className="prose prose-invert max-w-none">
      {content.split("\n").map((line, i) => {
        const text = cleanText(line.trim());

        if (line.startsWith("### ")) {
          return (
            <h3
              key={i}
              className="text-xl font-semibold mt-6 mb-2 text-cyan-400 border-b border-gray-700 pb-1"
            >
              {text}
            </h3>
          );
        } else if (line.startsWith("#### ")) {
          return (
            <h4
              key={i}
              className="text-lg font-semibold mt-4 mb-1 text-cyan-300"
            >
              {text}
            </h4>
          );
        } else if (line.match(/^\d+\./)) {
          return (
            <ol key={i} className="list-decimal list-inside ml-4 mb-1">
              <li>{text.slice(text.indexOf(".") + 1).trim()}</li>
            </ol>
          );
        } else if (line.startsWith("-") || line.startsWith("*")) {
          return (
            <ul key={i} className="list-disc list-inside ml-4 mb-1">
              <li>{text.replace(/^[-]\s/, "")}</li>
            </ul>
          );
        } else if (line.startsWith("```")) {
          return (
            <pre
              key={i}
              className="bg-gray-800 text-gray-100 p-3 rounded-md overflow-x-auto my-2"
            >
              <code>{text}</code>
            </pre>
          );
        } else if (line.trim() === "---") {
          return <hr key={i} className="border-gray-700 my-4" />;
        } else if (text) {
          return (
            <p key={i} className="mb-2 leading-relaxed">
              {text}
            </p>
          );
        } else {
          return null;
        }
      })}
  </div>
  );
}