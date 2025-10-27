import { useEffect, useState } from "react"
import ForceGraph2D from "react-force-graph-2d"

export default function RepoGraph({ graphData }) {
  const [data, setData] = useState({ nodes: [], links: [] })
  const [hoveredNode, setHoveredNode] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  console.log(graphData)
  useEffect(() => {
    if (!graphData) return
    setData(graphData)
  }, [graphData])

  // Extract filename from full path
  const getFileName = (path) => {
    if (!path) return "unknown"
    return path.split("/").pop() || path
  }

  // Color-code nodes by file type
  const getNodeColor = (node) => {
    if (node.group === 0) return "#3b82f6" // folder - blue
    const fileName = getFileName(node.id)
    if (fileName.endsWith(".tsx") || fileName.endsWith(".ts")) return "#10b981" // typescript - green
    if (fileName.endsWith(".jsx") || fileName.endsWith(".js")) return "#f59e0b" // javascript - amber
    if (fileName.endsWith(".json")) return "#8b5cf6" // json - purple
    if (fileName.endsWith(".css") || fileName.endsWith(".scss")) return "#ec4899" // styles - pink
    if (fileName.endsWith(".md")) return "#6366f1" // markdown - indigo
    return "#6b7280" // default - gray
  }

  return (
    <div className="flex justify-center mt-12">
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-6 w-[80vw] h-[70vh] shadow-2xl overflow-hidden">
        {/* Grid background pattern */}
        <div
          className="absolute inset-0 opacity-5 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(0deg, transparent 24%, rgba(255,255,255,.05) 25%, rgba(255,255,255,.05) 26%, transparent 27%, transparent 74%, rgba(255,255,255,.05) 75%, rgba(255,255,255,.05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255,255,255,.05) 25%, rgba(255,255,255,.05) 26%, transparent 27%, transparent 74%, rgba(255,255,255,.05) 75%, rgba(255,255,255,.05) 76%, transparent 77%, transparent)",
            backgroundSize: "50px 50px",
          }}
        />

        <ForceGraph2D
          graphData={data}
          nodeCanvasObject={(node, ctx, globalScale) => {
            const fileName = getFileName(node.id)
            const isFolder = node.group === 0
            const emoji = isFolder ? "📁" : "📄"
            const fontSize = 12 / globalScale
            const nodeRadius = isFolder ? 8 : 6

            // Draw node circle
            ctx.fillStyle = getNodeColor(node)
            ctx.beginPath()
            ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI)
            ctx.fill()

            // Draw highlight on hover
            if (hoveredNode === node.id) {
              ctx.strokeStyle = "rgba(255, 255, 255, 0.8)"
              ctx.lineWidth = 2 / globalScale
              ctx.beginPath()
              ctx.arc(node.x, node.y, nodeRadius + 3, 0, 2 * Math.PI)
              ctx.stroke()
            }

            // Draw label with filename only
            ctx.font = `bold ${fontSize}px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
            ctx.fillStyle = "#ffffff"
            ctx.textAlign = "center"
            ctx.textBaseline = "middle"
            ctx.fillText(`${emoji} ${fileName}`, node.x, node.y + 12)
          }}
          onNodeHover={(node) => {
            setHoveredNode(node?.id || null)
            if (node) {
              setTooltipPos({ x: node.x || 0, y: node.y || 0 })
            }
          }}
          linkColor={() => "rgba(148, 163, 184, 0.3)"}
          linkWidth={() => 1.5}
          linkDirectionalParticles={2}
          linkDirectionalParticleSpeed={0.02}
          linkDirectionalParticleWidth={2}
          nodeAutoColorBy="group"
          width={1000}
          height={600}
          d3Force="charge"
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
        />

        {/* Hover tooltip showing full path */}
        {hoveredNode && (
          <div
            className="absolute bg-slate-950 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 pointer-events-none shadow-lg max-w-xs break-all"
            style={{
              left: `${tooltipPos.x + 20}px`,
              top: `${tooltipPos.y - 30}px`,
              transform: "translateX(-50%)",
            }}
          >
            <div className="font-semibold text-cyan-400 mb-1">Full Path:</div>
            <div className="font-mono text-xs text-slate-300">{hoveredNode}</div>
          </div>
        )}

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-slate-950/80 border border-slate-700 rounded-lg p-3 text-xs text-slate-300 backdrop-blur-sm">
          <div className="font-semibold text-slate-100 mb-2">Legend:</div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#3b82f6" }}></div> Folder
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#10b981" }}></div> TypeScript
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#f59e0b" }}></div> JavaScript
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#8b5cf6" }}></div> JSON
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// import { useEffect, useState } from "react";
// import ForceGraph2D from "react-force-graph-2d";

// export default function RepoGraph({ graphData }) {
//   const [data, setData] = useState({ nodes: [], links: [] });

//   useEffect(() => {
//     if (!graphData) return;
//     setData(graphData);
//   }, [graphData]);

//   return (
//     <div className="flex justify-center mt-12">
//       <div className="bg-black/50 border border-gray-700 rounded-2xl p-4 w-[80vw] h-[70vh] shadow-lg">
//         <ForceGraph2D
//           graphData={data}
//           nodeCanvasObject={(node, ctx, globalScale) => {
//             const label = node.id ?? "unknown"; // fallback if id is undefined
//             const emoji = node.group === 0 ? "📁" : "📄"; // folder vs file
//             const fontSize = 12 / globalScale;
//             ctx.font = `${fontSize}px Sans-Serif`;
//             ctx.fillStyle = "#00ffff";
//             ctx.textAlign = "center";
//             ctx.textBaseline = "middle";
//             ctx.fillText(`${emoji} ${label}`, node.x, node.y + 10);
//           }}
//           linkColor={() => "rgba(255,255,255,0.4)"}
//           linkDirectionalParticles={2}
//           linkDirectionalParticleSpeed={0.02}
//           nodeAutoColorBy="group"
//           width={1000}
//           height={600}
//         />
//       </div>
//     </div>
//   );
// }