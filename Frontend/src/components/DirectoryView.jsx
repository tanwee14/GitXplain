export default function DirectoryView() {
  const files = [
    ".github", ".gitignore", "LICENSE", "README.md",
    "docs", "gitforme", "llm-server", "package.json", "src"
  ];

  return (
    <div className="border-2 border-gray-700 rounded-xl p-4 shadow-md bg-gray-800 text-gray-200">
      <ul className="space-y-2">
        {files.map((file, i) => (
          <li key={i} className="hover:text-yellow-300 cursor-pointer">{file}</li>
        ))}
      </ul>
    </div>
  );
}
