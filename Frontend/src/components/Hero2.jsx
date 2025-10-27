
import {  ArrowRight , Loader, Zap } from "lucide-react";
import { useState } from "react";

export default function App({setGraphData,setRepoInfo,setDirectoryData,setrepourl}) {
    const [repoPath, setRepoPath] = useState("")
      const [loading, setLoading] = useState(false)
      
// const handleCook = async () => {
//     if (!repoPath) return
//     setLoading(true)
//     try {
//       const res = await fetch("http://127.0.0.1:8000/graph/analyze-repo/", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ repo_path: repoPath }),
//       })
//       console.log("hhhhhhhhhhhhhhhhhhhhhh")
//       const data = await res.json()
//       console.log("Raw Data:", data)
//       const repoDataUrl = new URL("http://127.0.0.1:8000/fetch_repo");
//       repoDataUrl.searchParams.append("repo_url", repoPath);
//       console.log(r)
     
//       const repoDataRes = fetch(repoDataUrl);

//       if (!repoDataRes.ok) {
//       const errorData = await repoDataRes.json();
//       throw new Error(`Fetch Repo Data Error: ${errorData.detail || repoDataRes.statusText}`);
//     }
//     const repoInfo = await repoDataRes.json();
//     console.log("Repo Info Data:", repoInfo);
//     setRepoInfo(repoInfo);
//       const convertTreeToGraph = (tree) => {
//         const nodes = []
//         const links = []

//         function traverse(node, parentId = null) {
//           nodes.push({ id: node.id, group: node.type === "directory" ? 0 : 1 })
//           if (parentId) links.push({ source: parentId, target: node.id })
//           if (node.children) node.children.forEach((child) => traverse(child, node.id))
//         }

//         traverse(data)
//         return { nodes, links }
//       }

//       const graph = convertTreeToGraph(data)
//       console.log("Graph Data:", graph)

//       setGraphData(graph)
//     } catch (err) {
//       console.error("Error fetching repo structure:", err)
//       alert("Something went wrong while analyzing the repo.")
//     } finally {
//       setLoading(false)
//     }
//   }

const handleCook = async () => {
  if (!repoPath) return;
  setLoading(true);
  try {
    // First request (analyze repo)
    setrepourl(repoPath)
    const res = await fetch("http://127.0.0.1:8000/graph/analyze-repo/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repo_path: repoPath }),
    });
    console.log("hhhhhhhhhhhhhhhhhhhhhh");
    const data = await res.json();
    console.log("Raw Data:", data);
    setDirectoryData(data);
    // Second request (fetch repo) using POST body instead of query param
    const repoDataRes = await fetch("http://127.0.0.1:8000/fetch_repo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repo_path: repoPath }),
    });

    if (!repoDataRes.ok) {
      const errorData = await repoDataRes.json();
      throw new Error(`Fetch Repo Data Error: ${errorData.detail || repoDataRes.statusText}`);
    }

    const repoInfo = await repoDataRes.json();
    console.log("Repo Info Data:", repoInfo);
    setRepoInfo(repoInfo);

    // Convert tree to graph
    const convertTreeToGraph = (tree) => {
      const nodes = [];
      const links = [];

      function traverse(node, parentId = null) {
        nodes.push({ id: node.id, group: node.type === "directory" ? 0 : 1 });
        if (parentId) links.push({ source: parentId, target: node.id });
        if (node.children) node.children.forEach((child) => traverse(child, node.id));
      }

      traverse(data);
      return { nodes, links };
    };

    const graph = convertTreeToGraph(data);
    console.log("Graph Data:", graph);
    setGraphData(graph);

  } catch (err) {
    console.error("Error fetching repo structure:", err);
    alert("Something went wrong while analyzing the repo.");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-gray-950 text-white relative overflow-hidden m-0 p-0">
      {/* Polka dot background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle,_rgba(255,255,255,0.4)_1px,_transparent_1px)] bg-[length:20px_20px]" />
        {/* flex items-center justify-between px-6 py-2 border-b-2 border-gray-900 */}
      

      <main className="relative z-10 flex flex-col items-center text-center mt-24 px-6">
        <h2 className="text-5xl md:text-6xl font-extrabold leading-tight mb-4">
          Understand Any GitHub Repo Instantly ⚡
        </h2>
        <p className="text-gray-300 max-w-2xl mb-8">
          Paste a repository link, and gitXplain breaks down its structure, logic,
          and key files into clear, human-like explanations.
        </p>

        {/* Input Section */}

        <div className="flex w-full max-w-xl bg-black/50 border border-gray-700 rounded-2xl p-2 shadow-[6px_6px_0px_black] gap-3">
  <input
    type="text"
    value={repoPath}
    onChange={(e) => setRepoPath(e.target.value)}
    onKeyPress={(e) => e.key === "Enter" && handleCook()}
    placeholder="Enter GitHub repo URL..."
    className="flex-1 px-6 py-4 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 text-base"
  />
  <button
    onClick={handleCook}
    disabled={loading || !repoPath}
    className={`px-6 py-4 font-semibold rounded-xl flex items-center justify-center gap-3 transition-all duration-300 shadow-lg
      ${
        loading || !repoPath
          ? "bg-blue-800/40 cursor-not-allowed text-gray-300"
          : "bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white hover:shadow-blue-500/40"
      }`}
  >
    {loading ? (
      <>
        <Loader size={20} className="animate-spin" />
        <span>Analyzing Repository...</span>
      </>
    ) : (
      <>
        <ArrowRight size={20} />
        <span>Cook Graph</span>
      </>
    )}
  </button>
</div>


        {/* Feature cards */}
        <div className="grid md:grid-cols-3 gap-8 mt-20 max-w-6xl">
          <FeatureCard
            title="Auto Summary"
            desc="Instantly generate structured summaries of codebases."
          />
          <FeatureCard
            title="Dependency Graph"
            desc="Visualize relationships between files, modules, and functions."
          />
          <FeatureCard
            title="AI-Powered Q&A"
            desc="Ask natural questions about the repo and get instant insights."
          />
        </div>
      </main>

      <footer className="relative z-10 text-gray-400 text-sm mt-24 mb-6 text-center">
        © 2025 gitXplain — Built for Developers, by Developers 💻
      </footer>
    </div>
  );
}

function FeatureCard({ title, desc }) {
  return (
    <div className="bg-black/60 border border-gray-700 rounded-2xl p-6 shadow-[6px_6px_0px_black] hover:shadow-[8px_8px_0px_black] transition-all duration-200">
      <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
      <p className="text-gray-300">{desc}</p>
    </div>
  );
}