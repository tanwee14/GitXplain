// "use client";
// import { useState, useEffect } from "react";
// import { Loader, FileText, Download ,ArrowLeft } from "lucide-react";

// export default function GenerateReadme({ repourl ,setActivePage}) {
//   const [readme, setReadme] = useState("");
//   const [loading, setLoading] = useState(false);

//   // automatically generate README when component loads and repourl is received
//   useEffect(() => {
//     if (repourl) {
//       handleGenerate();
//     }
//   }, [repourl]);
  

//   const handleGenerate = async () => {
//     setLoading(true);
//     setReadme("");

//     try {
//       const res = await fetch("http://127.0.0.1:8000/generate/generate-readme", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ repo_url: repourl }),
//       });

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.detail || "Failed to generate README");
//       setReadme(data.readme);
//     } catch (err) {
//       alert("Error: " + err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const downloadReadme = () => {
//     const blob = new Blob([readme], { type: "text/markdown" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "README.md";
//     a.click();
//   };

//   return (
//     <div className="flex flex-col items-center text-center mt-10 px-6">
//       <h2 className="text-3xl font-bold mb-4 text-white">
//         📝 Generated README for Repo
//       </h2>

//       <button
//         onClick={() => setActivePage("repoPage")}
//         className="absolute top-4 left-4 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
//       >
//         <ArrowLeft size={18} /> Go Back
//       </button>

//       {/* show repo URL that was passed */}
//       <p className="text-gray-400 mb-6">
//         <strong>Repository:</strong> {repourl}
//       </p>

//       <button
//         onClick={handleGenerate}
//         disabled={loading}
//         className={`px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 ${
//           loading
//             ? "bg-gray-700 cursor-not-allowed"
//             : "bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
//         } text-white`}
//       >
//         {loading ? <Loader className="animate-spin" /> : <FileText />}
//         {loading ? "Generating..." : "Regenerate README"}
//       </button>

//       {readme && (
//         <div className="mt-10 bg-gray-900 border border-gray-700 p-6 rounded-xl max-w-3xl text-left text-gray-100 whitespace-pre-wrap">
//           <button
//             onClick={downloadReadme}
//             className="mb-4 bg-green-600 hover:bg-green-700 px-4 py-2 rounded flex items-center gap-2"
//           >
//             <Download size={16} /> Download README
//           </button>
//           <pre>{readme}</pre>
//         </div>
//       )}
//     </div>
//   );
// }

"use client"
import { useState, useEffect } from "react"
import { Loader, FileText, Download, ArrowLeft, Edit2, Eye, Copy, Check } from "lucide-react"

export default function GenerateReadme({ repourl, setActivePage }) {
  const [readme, setReadme] = useState("")
  const [loading, setLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editedReadme, setEditedReadme] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (repourl) {
      handleGenerate()
    }
  }, [repourl])

  const handleGenerate = async () => {
    setLoading(true)
    setReadme("")
    setEditedReadme("")
    setIsEditing(false)

    try {
      const res = await fetch("http://127.0.0.1:8000/generate/generate-readme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo_url: repourl }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Failed to generate README")
      setReadme(data.readme)
      setEditedReadme(data.readme)
    } catch (err) {
      alert("Error: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  const downloadReadme = () => {
    const content = isEditing ? editedReadme : readme
    const blob = new Blob([content], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "README.md"
    a.click()
    URL.revokeObjectURL(url)
  }

  const copyToClipboard = () => {
    const content = isEditing ? editedReadme : readme
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const saveEdit = () => {
    setReadme(editedReadme)
    setIsEditing(false)
  }

  return (
   <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4 py-10 relative z-50">
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-pulse"></div>
      </div>

      <button
        onClick={() => setActivePage("repo")}
        className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-gray-300 hover:text-white transition-all duration-300 border border-slate-700/50 hover:border-slate-600 z-10"
      >
        <ArrowLeft size={18} /> Go Back
      </button>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        {/* Header Section */}
        <div className="w-full max-w-7xl mb-8">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="p-3 bg-gradient-to-br from-purple-600 to-cyan-600 rounded-xl shadow-lg">
              <FileText size={32} className="text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 via-white to-cyan-400 bg-clip-text text-transparent">
              README Generator
            </h1>
          </div>

          <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 mb-8 backdrop-blur-sm">
            <p className="text-sm text-gray-400 mb-1">Repository URL</p>
            <p className="text-gray-200 font-mono text-sm break-all">{repourl}</p>
          </div>

          <div className="flex flex-wrap gap-4 justify-center mb-8">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className={`px-8 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-300 text-lg ${
                loading
                  ? "bg-slate-700 cursor-not-allowed text-gray-400"
                  : "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white shadow-lg hover:shadow-purple-500/50"
              }`}
            >
              {loading ? <Loader className="animate-spin" size={22} /> : <FileText size={22} />}
              {loading ? "Generating..." : "Regenerate"}
            </button>

            {readme && (
              <>
                <button
                  onClick={() => {
                    setIsEditing(!isEditing)
                    if (isEditing) setEditedReadme(readme)
                  }}
                  className="px-8 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white transition-all duration-300 shadow-lg hover:shadow-slate-500/20 text-lg"
                >
                  {isEditing ? <Eye size={22} /> : <Edit2 size={22} />}
                  {isEditing ? "Preview" : "Edit"}
                </button>

                <button
                  onClick={downloadReadme}
                  className="px-8 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white transition-all duration-300 shadow-lg hover:shadow-cyan-500/50 text-lg"
                >
                  <Download size={22} /> Download
                </button>

                <button
                  onClick={copyToClipboard}
                  className="px-8 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white transition-all duration-300 shadow-lg hover:shadow-emerald-500/50 text-lg"
                >
                  {copied ? <Check size={22} /> : <Copy size={22} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
              </>
            )}
          </div>
        </div>

        {readme && (
          <div className="w-full max-w-7xl flex-1 flex flex-col">
            <div className="bg-slate-900/50 border border-slate-700/50 rounded-2xl overflow-hidden backdrop-blur-sm shadow-2xl flex flex-col h-full">
              <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-8 py-5 border-b border-slate-700/50 flex-shrink-0">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <FileText size={22} className="text-cyan-400" />
                  {isEditing ? "Edit README" : "README Preview"}
                </h2>
              </div>

              <div className="flex-1 p-8 overflow-hidden flex flex-col">
                {isEditing ? (
                  <div className="space-y-4 flex flex-col h-full">
                    <textarea
                      value={editedReadme}
                      onChange={(e) => setEditedReadme(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-xl p-6 text-gray-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 resize-none"
                      placeholder="Edit your README here..."
                    />
                    <div className="flex gap-3 justify-end flex-shrink-0">
                      <button
                        onClick={() => {
                          setEditedReadme(readme)
                          setIsEditing(false)
                        }}
                        className="px-6 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={saveEdit}
                        className="px-6 py-3 rounded-lg bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white transition-all shadow-lg hover:shadow-cyan-500/50 font-semibold"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="prose prose-invert max-w-none h-full overflow-y-auto custom-scrollbar">
                    <div className="text-gray-200 whitespace-pre-wrap font-mono text-sm leading-relaxed pr-4">
                      {readme}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="w-full max-w-7xl flex-1 flex items-center justify-center">
            <div className="bg-slate-900/50 border border-slate-700/50 rounded-2xl p-16 backdrop-blur-sm text-center">
              <Loader className="animate-spin mx-auto mb-6 text-cyan-400" size={56} />
              <p className="text-gray-300 text-2xl font-semibold">Generating your README...</p>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(6, 182, 212, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(6, 182, 212, 0.8);
        }
      `}</style>
    </div>
  )
}
