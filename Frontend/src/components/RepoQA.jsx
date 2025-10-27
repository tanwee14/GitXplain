// "use client"
// import { useState, useRef, useEffect } from "react"
// import { Send, Loader, GitBranch, Bot, User, Sparkles } from "lucide-react"

// export default function RepoQA(repourl , setActivePage) {
//   const [repoUrl, setRepoUrl] = useState("")
//   const [question, setQuestion] = useState("")
//   const [messages, setMessages] = useState([])
//   const [loading, setLoading] = useState(false)
//   const [processing, setProcessing] = useState(false)
//   const [processed, setProcessed] = useState(false)
//   const chatEndRef = useRef(null)

//   useEffect(() => {
//     chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
//   }, [messages])

//   const handleProcessRepo = async () => {
//     if (!repoUrl) return alert("Please enter a GitHub repo URL!")
//     setProcessing(true)

//     try {
//       const res = await fetch("http://127.0.0.1:8000/graph-rag/process-repo", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ repo_url: repoUrl }),
//       })
//       const data = await res.json()
//       setProcessed(true)
//       setMessages([
//         {
//           sender: "bot",
//           text: `✨ Repository processed successfully! I'm ready to answer questions about **${repoUrl}**. What would you like to know?`,
//         },
//       ])
//     } catch (err) {
//       console.error(err)
//       alert("Error processing repository.")
//     } finally {
//       setProcessing(false)
//     }
//   }

//   const handleAsk = async () => {
//     if (!question) return
//     const userMsg = { sender: "user", text: question }
//     setMessages((prev) => [...prev, userMsg])
//     setQuestion("")
//     setLoading(true)

//     try {
//       const res = await fetch("http://127.0.0.1:8000/graph-rag/query", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ query: userMsg.text, top_k: 5 }),
//       })
//       const data = await res.json()
//       const botMsg = {
//         sender: "bot",
//         text: data.response || "🤔 Sorry, I couldn't find an answer.",
//       }
//       setMessages((prev) => [...prev, botMsg])
//     } catch (err) {
//       console.error("Error:", err)
//       setMessages((prev) => [...prev, { sender: "bot", text: "⚠️ Something went wrong, please try again." }])
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4 py-10">
//       {/* Animated background gradient */}
//       <div className="fixed inset-0 -z-10 overflow-hidden">
//         <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse"></div>
//         <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-pulse"></div>
//       </div>

//       <button
//         onClick={() => setActivePage("repo")}
//         className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-gray-300 hover:text-white transition-all duration-300 border border-slate-700/50 hover:border-slate-600 z-10"
//       >
//         <ArrowLeft size={18} /> Go Back
//       </button>

//       <div className="w-full max-w-2xl">
//         {/* Header with Bot Icon */}
//         <div className="text-center mb-8">
//           <div className="flex justify-center mb-4">
//             <div className="relative">
//               <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full blur-lg opacity-75 animate-pulse"></div>
//               <div className="relative bg-black p-4 rounded-full border border-purple-500/50">
//                 <Bot size={48} className="text-transparent bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text" />
//               </div>
//             </div>
//           </div>
//           <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
//             GitXplain
//           </h1>
//           <p className="text-slate-400 text-lg flex items-center justify-center gap-2">
//             <Sparkles size={16} className="text-purple-400" />
//             Your AI Repository Assistant
//           </p>
//         </div>

//         {/* Main Container */}
//         <div className="bg-gradient-to-b from-slate-900/80 to-slate-950/80 border border-slate-800/50 rounded-2xl shadow-2xl backdrop-blur-xl p-6 space-y-4">
//           {/* Repo Input Section */}
//           <div className="space-y-3">
//             <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
//               <GitBranch size={16} className="text-purple-400" />
//               Repository URL
//             </label>
//             <div className="flex gap-2">
//               <input
//                 type="text"
//                 placeholder="https://github.com/user/repo"
//                 value={repoUrl}
//                 onChange={(e) => {
//                   setRepoUrl(e.target.value)
//                   setProcessed(false)
//                   setMessages([])
//                 }}
//                 className="flex-1 px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all duration-300"
//               />
//               <button
//                 onClick={handleProcessRepo}
//                 disabled={processing}
//                 className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50 transition-all duration-300 shadow-lg hover:shadow-purple-500/50"
//               >
//                 {processing ? <Loader className="animate-spin" size={18} /> : <GitBranch size={18} />}
//                 {processing ? "Processing..." : "Process"}
//               </button>
//             </div>
//           </div>

//           {/* Chat Section */}
//           {processed && (
//             <>
//               {/* Chat Messages */}
//               <div className="bg-slate-900/40 border border-slate-800/50 rounded-xl p-4 h-[450px] overflow-y-auto space-y-3 custom-scroll">
//                 {messages.length === 0 && (
//                   <div className="h-full flex items-center justify-center">
//                     <p className="text-slate-500 text-center">👋 Ask me anything about your repository!</p>
//                   </div>
//                 )}
//                 {messages.map((msg, i) => (
//                   <div
//                     key={i}
//                     className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}
//                   >
//                     <div
//                       className={`max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed shadow-md transition-all duration-300 ${
//                         msg.sender === "user"
//                           ? "bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-br-none"
//                           : "bg-slate-800/70 text-slate-100 rounded-bl-none border border-slate-700/50"
//                       }`}
//                     >
//                       <div className="flex items-center gap-2 mb-2">
//                         {msg.sender === "user" ? (
//                           <User size={14} className="text-white" />
//                         ) : (
//                           <Bot size={14} className="text-cyan-400" />
//                         )}
//                         <span className="font-semibold text-xs uppercase tracking-wide opacity-75">
//                           {msg.sender === "user" ? "You" : "GitXplain"}
//                         </span>
//                       </div>
//                       <p className="whitespace-pre-wrap">{msg.text}</p>
//                     </div>
//                   </div>
//                 ))}
//                 {loading && (
//                   <div className="flex justify-start animate-fadeIn">
//                     <div className="bg-slate-800/70 text-slate-300 rounded-2xl rounded-bl-none p-4 text-sm flex items-center gap-2 border border-slate-700/50">
//                       <Loader className="animate-spin" size={14} />
//                       <span>Analyzing your repository...</span>
//                     </div>
//                   </div>
//                 )}
//                 <div ref={chatEndRef} />
//               </div>

//               {/* Input Section */}
//               <div className="flex gap-2">
//                 <input
//                   type="text"
//                   placeholder="Ask a question about your repo..."
//                   value={question}
//                   onChange={(e) => setQuestion(e.target.value)}
//                   onKeyDown={(e) => e.key === "Enter" && handleAsk()}
//                   className="flex-1 px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/30 transition-all duration-300"
//                 />
//                 <button
//                   onClick={handleAsk}
//                   disabled={loading}
//                   className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-700 hover:to-cyan-600 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 disabled:opacity-50 shadow-lg hover:shadow-cyan-500/50"
//                 >
//                   {loading ? <Loader className="animate-spin" size={18} /> : <Send size={18} />}
//                   Send
//                 </button>
//               </div>
//             </>
//           )}
//         </div>

//         {/* Footer */}
//         <div className="text-center mt-6 text-slate-500 text-sm">
//           <p>Powered by Graph RAG • Process once, ask unlimited questions</p>
//         </div>
//       </div>

//       <style jsx>{`
//         @keyframes fadeIn {
//           from {
//             opacity: 0;
//             transform: translateY(10px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }

//         .animate-fadeIn {
//           animation: fadeIn 0.3s ease-out;
//         }

//         .custom-scroll::-webkit-scrollbar {
//           width: 6px;
//         }

//         .custom-scroll::-webkit-scrollbar-track {
//           background: transparent;
//         }

//         .custom-scroll::-webkit-scrollbar-thumb {
//           background: rgba(148, 113, 233, 0.5);
//           border-radius: 3px;
//         }

//         .custom-scroll::-webkit-scrollbar-thumb:hover {
//           background: rgba(148, 113, 233, 0.8);
//         }
//       `}</style>
//     </div>
//   )
// }

"use client"
import { useState, useRef, useEffect } from "react"
import { Send, Loader, GitBranch, Bot, User, Sparkles, ArrowLeft } from "lucide-react"

export default function RepoQA({ repourl, setActivePage }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [processing, setProcessing] = useState(true)
  const [processed, setProcessed] = useState(false)
  const [question, setQuestion] = useState("")
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Automatically process repo when component mounts
  useEffect(() => {
    if (repourl) handleProcessRepo()
  }, [repourl])

  const handleProcessRepo = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/graph-rag/process-repo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo_url: repourl }),
      })
      const data = await res.json()
      setProcessed(true)
      setMessages([
        {
          sender: "bot",
          text: `✅ Repository processed successfully! I’m ready to answer questions about **${repourl}**.`,
        },
      ])
    } catch (err) {
      console.error(err)
      alert("Error processing repository.")
    } finally {
      setProcessing(false)
    }
  }

  const handleAsk = async () => {
    if (!question) return
    const userMsg = { sender: "user", text: question }
    setMessages((prev) => [...prev, userMsg])
    setQuestion("")
    setLoading(true)

    try {
      const res = await fetch("http://127.0.0.1:8000/graph-rag/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userMsg.text, top_k: 5 }),
      })
      const data = await res.json()
      const botMsg = {
        sender: "bot",
        text: data.response || "🤔 Sorry, I couldn’t find an answer.",
      }
      setMessages((prev) => [...prev, botMsg])
    } catch (err) {
      console.error("Error:", err)
      setMessages((prev) => [...prev, { sender: "bot", text: "⚠️ Something went wrong, please try again." }])
    } finally {
      setLoading(false)
    }
  }

  return (
   <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4 py-10 relative z-50">

      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-pulse"></div>
      </div>

      {/* Back Button */}
      <button
        onClick={() => setActivePage("repo")}
        className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-600 text-gray-300 hover:text-white hover:border-white transition-all duration-300 z-10"
      >
        <ArrowLeft size={18} /> Go Back
      </button>

      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full blur-lg opacity-75 animate-pulse"></div>
              <div className="relative bg-black p-4 rounded-full border border-purple-500/50">
                <Bot size={48} className="text-transparent bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text" />
              </div>
            </div>
          </div>
          <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
            GitXplain
          </h1>
          <p className="text-slate-400 text-lg flex items-center justify-center gap-2">
            <Sparkles size={16} className="text-purple-400" />
            Your AI Repository Assistant
          </p>
        </div>

        {/* Loading Screen While Processing */}
        {processing && (
          <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-8 text-center shadow-lg">
            <Loader className="animate-spin mx-auto mb-4 text-cyan-400" size={40} />
            <p className="text-gray-300 text-lg">Processing repository...</p>
          </div>
        )}

        {/* Chat Section */}
        {processed && !processing && (
          <>
            <div className="bg-slate-900/40 border border-slate-800/50 rounded-xl p-4 h-[450px] overflow-y-auto space-y-3 custom-scroll">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed shadow-md transition-all duration-300 ${
                      msg.sender === "user"
                        ? "bg-slate-700 text-white rounded-br-none"
                        : "bg-slate-800/70 text-slate-100 rounded-bl-none border border-slate-700/50"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {msg.sender === "user" ? (
                        <User size={14} className="text-white" />
                      ) : (
                        <Bot size={14} className="text-cyan-400" />
                      )}
                      <span className="font-semibold text-xs uppercase tracking-wide opacity-75">
                        {msg.sender === "user" ? "You" : "GitXplain"}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start animate-fadeIn">
                  <div className="bg-slate-800/70 text-slate-300 rounded-2xl rounded-bl-none p-4 text-sm flex items-center gap-2 border border-slate-700/50">
                    <Loader className="animate-spin" size={14} />
                    <span>Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Section */}
            <div className="flex gap-2 mt-4">
              <input
                type="text"
                placeholder="Ask a question about your repo..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAsk()}
                className="flex-1 px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/30 transition-all duration-300"
              />
              <button
                onClick={handleAsk}
                disabled={loading}
                className="px-6 py-3 border border-white text-white rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 hover:bg-white hover:text-black disabled:opacity-50"
              >
                {loading ? <Loader className="animate-spin" size={18} /> : <Send size={18} />}
                Send
              </button>
            </div>
          </>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .custom-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: rgba(148, 113, 233, 0.5);
          border-radius: 3px;
        }
      `}</style>
    </div>
  )
}
