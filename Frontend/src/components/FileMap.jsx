import { useEffect, useRef, useState } from "react";

export default function FileMap() {
  const [ForceGraph2D, setForceGraph2D] = useState(null);

  useEffect(() => {
    import("react-force-graph-2d").then((mod) => setForceGraph2D(() => mod.default));
  }, []);

  const data = {
    nodes: [
      { id: "docs", group: 1 },
      { id: "src", group: 1 },
      { id: "README.md", group: 2 },
      { id: "package.json", group: 2 },
    ],
    links: [
      { source: "docs", target: "src" },
      { source: "src", target: "README.md" },
      { source: "README.md", target: "package.json" },
    ],
  };

  if (!ForceGraph2D)
    return <div className="text-gray-400">Loading File Map...</div>;

  return (
    <div className="border-2 border-gray-700 rounded-xl p-4 shadow-md bg-gray-800">
      <ForceGraph2D
        graphData={data}
        nodeLabel="id"
        nodeAutoColorBy="group"
        width={600}
        height={400}
      />
    </div>
  );
}
