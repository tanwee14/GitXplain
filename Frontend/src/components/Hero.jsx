// Hero.jsx
import { useState } from "react";
import { ArrowRight, Loader } from "lucide-react";

export default function Hero({ setGraphData }) {
  const [repoPath, setRepoPath] = useState("");
  const [loading, setLoading] = useState(false);

const handleCook = async () => {
  if (!repoPath) return;
  setLoading(true);
  try {
    const res = await fetch("http://127.0.0.1:8000/graph/analyze-repo/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repo_path: repoPath }), // keep as-is
    });

    const data = await res.json();
    console.log("Raw Data:", data);

    // Convert file tree JSON -> graph format for ForceGraph2D
    const convertTreeToGraph = (tree) => {
      const nodes = [];
      const links = [];

      function traverse(node, parentId = null) {
        nodes.push({ id: node.id, group: node.type === "directory" ? 0 : 1 });
        if (parentId) links.push({ source: parentId, target: node.id });
        if (node.children) node.children.forEach((child) => traverse(child, node.id));
      }

      traverse(data); // start from root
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
    <div className="flex flex-col items-center mt-12">
      <input
        type="text"
        placeholder="Enter local repo path or folder name"
        value={repoPath}
        onChange={(e) => setRepoPath(e.target.value)}
        className="border rounded-xl px-4 py-2 w-96 focus:outline-none shadow"
      />
      <button
        onClick={handleCook}
        disabled={loading}
        className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-xl flex items-center gap-2 hover:bg-purple-700"
      >
        {loading ? <Loader className="animate-spin" size={18} /> : <ArrowRight size={18} />}
        {loading ? "Analyzing..." : "Cook"}
      </button>
    </div>
  );
}
