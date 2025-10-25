"use client"

import { useState } from "react"
import { ArrowRight, Loader, Zap } from 'lucide-react'

export default function Hero({ setGraphData }) {
  const [repoPath, setRepoPath] = useState("")
  const [loading, setLoading] = useState(false)

  const handleCook = async () => {
    if (!repoPath) return
    setLoading(true)
    try {
      const res = await fetch("http://127.0.0.1:8000/graph/analyze-repo/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo_path: repoPath }),
      })

      const data = await res.json()
      console.log("Raw Data:", data)

      const convertTreeToGraph = (tree) => {
        const nodes = []
        const links = []

        function traverse(node, parentId = null) {
          nodes.push({ id: node.id, group: node.type === "directory" ? 0 : 1 })
          if (parentId) links.push({ source: parentId, target: node.id })
          if (node.children) node.children.forEach((child) => traverse(child, node.id))
        }

        traverse(data)
        return { nodes, links }
      }

      const graph = convertTreeToGraph(data)
      console.log("Graph Data:", graph)

      setGraphData(graph)
    } catch (err) {
      console.error("Error fetching repo structure:", err)
      alert("Something went wrong while analyzing the repo.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-black overflow-hidden flex items-center justify-center">
      {/* <CHANGE> Dark gradient background with black base */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-black to-slate-950" />

      {/* Grid pattern background */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            "linear-gradient(0deg, transparent 24%, rgba(255,255,255,.05) 25%, rgba(255,255,255,.05) 26%, transparent 27%, transparent 74%, rgba(255,255,255,.05) 75%, rgba(255,255,255,.05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255,255,255,.05) 25%, rgba(255,255,255,.05) 26%, transparent 27%, transparent 74%, rgba(255,255,255,.05) 75%, rgba(255,255,255,.05) 76%, transparent 77%, transparent)",
          backgroundSize: "50px 50px",
        }}
      />

      {/* <CHANGE> Animated gradient orbs for visual depth */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-2xl px-6 py-20">
        {/* <CHANGE> Badge with icon and text */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-full backdrop-blur-sm">
            <Zap size={16} className="text-cyan-400" />
            <span className="text-sm text-slate-300">Visualize Your Repository</span>
          </div>
        </div>

        {/* <CHANGE> Large bold heading with gradient text */}
        <h1 className="text-5xl md:text-6xl font-bold text-white text-center mb-6 leading-tight">
          Analyze Your
          <span className="block bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Repository Structure
          </span>
        </h1>

        {/* <CHANGE> Descriptive subtitle */}
        <p className="text-lg text-slate-400 text-center mb-12 max-w-xl mx-auto">
          Visualize your project dependencies and file relationships in an interactive graph. Understand your codebase
          at a glance.
        </p>

        {/* <CHANGE> Long input field with hover effects */}
        <div className="space-y-4">
          <div className="relative group">
            <input
              type="text"
              placeholder="Enter local repo path or folder name (e.g., /Users/name/projects/my-app)"
              value={repoPath}
              onChange={(e) => setRepoPath(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleCook()}
              className="w-full px-6 py-4 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300 text-base"
            />
            {/* <CHANGE> Gradient overlay on hover */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500/0 via-cyan-500/0 to-blue-500/0 group-hover:from-cyan-500/10 group-hover:via-cyan-500/5 group-hover:to-blue-500/10 pointer-events-none transition-all duration-300" />
          </div>

          {/* <CHANGE> Gradient button with loading state */}
          <button
            onClick={handleCook}
            disabled={loading || !repoPath}
            className="w-full px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-slate-700 disabled:to-slate-800 disabled:cursor-not-allowed text-white font-semibold rounded-xl flex items-center justify-center gap-3 transition-all duration-300 shadow-lg hover:shadow-cyan-500/50 disabled:shadow-none"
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

        {/* <CHANGE> Helper text for user guidance */}
        <p className="text-sm text-slate-500 text-center mt-6">Press Enter or click Cook to analyze your repository</p>
      </div>
    </div>
  )
}