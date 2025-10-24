import { useEffect, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";

export default function RepoGraph({ graphData }) {
  const [data, setData] = useState({ nodes: [], links: [] });

  useEffect(() => {
    if (!graphData) return;
    setData(graphData);
  }, [graphData]);

  return (
    <div className="flex justify-center mt-12">
      <div className="bg-black/50 border border-gray-700 rounded-2xl p-4 w-[80vw] h-[70vh] shadow-lg">
        <ForceGraph2D
          graphData={data}
          nodeCanvasObject={(node, ctx, globalScale) => {
            const label = node.id ?? "unknown"; // fallback if id is undefined
            const emoji = node.group === 0 ? "📁" : "📄"; // folder vs file
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.fillStyle = "#00ffff";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(`${emoji} ${label}`, node.x, node.y + 10);
          }}
          linkColor={() => "rgba(255,255,255,0.4)"}
          linkDirectionalParticles={2}
          linkDirectionalParticleSpeed={0.02}
          nodeAutoColorBy="group"
          width={1000}
          height={600}
        />
      </div>
    </div>
  );
}
