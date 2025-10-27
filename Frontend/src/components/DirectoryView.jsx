// import { useState } from "react";
// import { Folder, FileText, ChevronRight } from "lucide-react";

// export default function DirectoryView({ directoryData }) {
//   if (!directoryData || !directoryData.children) {
//     return (
//       <div className="border-2 border-gray-700 rounded-xl p-4 shadow-md bg-gray-800 text-gray-300">
//         <p>Loading directory structure...</p>
//       </div>
//     );
//   }

//   // Recursive renderer for directories & files
//   const renderTree = (node, level = 0) => {
//     const isDirectory = node.type === "directory";
//     const [expanded, setExpanded] = useState(level === 0); // root open by default
//     const Icon = isDirectory ? Folder : FileText;
//     const color = isDirectory ? "text-yellow-400" : "text-blue-400";

//     return (
//       <div key={node.id || node.name}>
//         <div
//           className="flex items-center gap-2 hover:text-yellow-200 cursor-pointer"
//           style={{ marginLeft: `${level * 12}px` }}
//           onClick={() => isDirectory && setExpanded(!expanded)}
//         >
//           {isDirectory && (
//             <ChevronRight
//               size={14}
//               className={`transition-transform duration-200 ${
//                 expanded ? "rotate-90 text-gray-300" : "text-gray-500"
//               }`}
//             />
//           )}
//           <Icon className={`${color}`} size={16} strokeWidth={2} />
//           <span>{node.name}</span>
//         </div>

//         {isDirectory && expanded && node.children && (
//           <div className="ml-4 border-l border-gray-700 pl-2 mt-1">
//             {node.children.map((child) => renderTree(child, level + 1))}
//           </div>
//         )}
//       </div>
//     );
//   };

//   return (
//     <div className="border-2 border-gray-700 rounded-xl p-4 shadow-md bg-gray-800 text-gray-200 overflow-auto max-h-[500px]">
//       <h2 className="font-semibold mb-3">📂 Repository Structure</h2>
//       {renderTree(directoryData)}
//     </div>
//   );
// }

import { useState } from "react";
import { Folder, FileText, ChevronRight } from "lucide-react";

function TreeNode({ node, level = 0 }) {
  const isDirectory = node.type === "directory";
  const [expanded, setExpanded] = useState(level === 0); // root open by default
  const Icon = isDirectory ? Folder : FileText;
  const color = isDirectory ? "text-yellow-400" : "text-blue-400";

  return (
    <div key={node.id || node.name}>
      <div
        className="flex items-center gap-2 hover:text-yellow-200 cursor-pointer"
        style={{ marginLeft: `${level * 12}px` }}
        onClick={() => isDirectory && setExpanded(!expanded)}
      >
        {isDirectory && (
          <ChevronRight
            size={14}
            className={`transition-transform duration-200 ${
              expanded ? "rotate-90 text-gray-300" : "text-gray-500"
            }`}
          />
        )}
        <Icon className={`${color}`} size={16} strokeWidth={2} />
        <span>{node.name}</span>
      </div>

      {isDirectory && expanded && node.children && (
        <div className="ml-4 border-l border-gray-700 pl-2 mt-1">
          {node.children.map((child) => (
            <TreeNode key={child.id || child.name} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DirectoryView({ directoryData }) {
  if (!directoryData || !directoryData.children) {
    return (
      <div className="border-2 border-gray-700 rounded-xl p-4 shadow-md bg-gray-800 text-gray-300">
        <p>Loading directory structure...</p>
      </div>
    );
  }

  return (
    <div className="border-2 border-gray-700 rounded-xl p-4 shadow-md bg-gray-800 text-gray-200 overflow-auto max-h-[500px]">
      <h2 className="font-semibold mb-3">📂 Repository Structure</h2>
      <TreeNode node={directoryData} />
    </div>
  );
}
