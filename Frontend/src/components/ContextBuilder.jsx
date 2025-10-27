// export default function ContextBuilder() {
//   return (
//     <div className="border-2 border-gray-700 rounded-xl shadow-md bg-gray-800 p-4 text-gray-200">
//       <h2 className="font-semibold mb-2">LLM Context Builder</h2>
//       <textarea
//         className="w-full h-24 bg-gray-900 border border-gray-600 rounded-md p-2 text-sm"
//         placeholder="Click 'Add Context' or 'Create Super Context'..."
//       ></textarea>
//       <div className="flex gap-3 mt-3">
//         <button className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded-md">
//           Create Super Context
//         </button>
//         <button className="bg-gray-600 hover:bg-gray-500 px-4 py-2 rounded-md">
//           Copy Context
//         </button>
//       </div>
//     </div>
//   );
// }


// export default function ContextBuilder({setActivePage}) {

//   const handleGenReadme=()=>{
//     setActivePage("generateReadme");
//   }

//   const handleRepoQnA = () => {
//     setActivePage("repoQA"); // switch to ReadmeGenerator
//   };

//   return (
//     <div className="border-2 border-gray-700 rounded-xl shadow-md bg-gray-800 p-4 text-gray-200">
//       <h2 className="font-semibold mb-2">Features</h2>

//       <div className="flex flex-wrap gap-3 mt-3">
        
//         <button 
//         onClick={handleGenReadme}
//         className="px-5 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 rounded-md font-semibold flex items-center gap-2 transition-all duration-300">
//           Generate Readme.md
//         </button>

//         <button  onClick={handleRepoQnA} className="px-5 py-2 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 rounded-md font-semibold flex items-center gap-2 transition-all duration-300">
//           RepoQnA
//         </button>
//       </div>
//     </div>
//   );
// }

export default function ContextBuilder({ setActivePage }) {
  const handleGenReadme = () => {
    setActivePage("generateReadme");
  };

  const handleRepoQnA = () => {
    setActivePage("repoQA");
  };

  return (
    <div className="border-2 border-gray-700 rounded-xl shadow-md bg-gray-900 p-6 text-gray-200">
      <h2 className="text-lg font-bold mb-4 text-white">✨ Features</h2>

      <div className="flex flex-wrap gap-4 mt-3">
        {/* Generate README Button */}
        <button
          onClick={handleGenReadme}
          className="px-6 py-2 border border-white rounded-lg text-white font-medium
                     hover:bg-white hover:text-black active:scale-95 transition-all duration-200 ease-in-out"
        >
          Generate Readme.md
        </button>

        {/* Repo QnA Button */}
        <button
          onClick={handleRepoQnA}
          className="px-6 py-2 border border-white rounded-lg text-white font-medium
                     hover:bg-white hover:text-black active:scale-95 transition-all duration-200 ease-in-out"
        >
          Repo QnA
        </button>
      </div>
    </div>
  );
}
