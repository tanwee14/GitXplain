import { useEffect, useState } from "react";

export default function TimeLine({ repourl, token = null, maxCommits = 10 }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTimeline = async () => {
      try {
        if (!repourl) 
            {console.log (hhhhhh);
        return;
            }
        const response = await fetch("http://127.0.0.1:8000/timeline/t", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            repo_url: repourl,
            token: token || null,
            max_commits: maxCommits,
          }),
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.detail || "Failed to fetch timeline");
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTimeline();
  }, [repourl, token, maxCommits]);

  // ---------------- Render ----------------
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-300 flex items-center justify-center">
        <p className="text-lg animate-pulse text-cyan-400">
          ⏳ Fetching commit timeline...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-300 flex items-center justify-center">
        <p className="text-red-400 font-semibold">❌ {error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-6">
      <div className="w-full max-w-3xl bg-gray-800 rounded-2xl shadow-xl p-6">
        <h1 className="text-2xl font-bold text-center text-cyan-400 mb-4">
          🧠 Gitxplain Commit Timeline
        </h1>

        <h2 className="text-lg font-semibold text-center text-gray-200">
          {data.repository}
        </h2>

        <p className="text-gray-400 text-sm text-center mb-5">
          Showing {data.total_commits} commits
        </p>

        <div className="space-y-4 max-h-[70vh] overflow-y-auto">
          {data.commits.map((commit, index) => (
            <div
              key={index}
              className="relative border-l border-cyan-600 pl-6 pb-4"
            >
              {/* Timeline Dot */}
              <span className="absolute left-0 top-2 w-3 h-3 bg-cyan-500 rounded-full"></span>

              <div className="bg-gray-700 rounded-lg p-4 shadow-md hover:shadow-lg hover:bg-gray-600 transition">
                <h3 className="font-semibold text-gray-100 text-base">
                  {commit.message}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  👤 {commit.author} — 🕓{" "}
                  {new Date(commit.date).toLocaleString()}
                </p>
                <a
                  href={commit.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 text-sm hover:underline"
                >
                  View Commit →
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
