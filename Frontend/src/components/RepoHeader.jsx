export default function RepoHeader() {
  return (
    <div className="bg-gray-900 text-white shadow-lg border-2 border-gray-700 rounded-xl p-6 mb-6">
      <h1 className="text-3xl font-semibold">
        herin7 / <span className="text-orange-400">gitforme</span>
      </h1>
      <p className="text-gray-400 mt-2">
        AI-powered GitHub code explorer — understand any repo in minutes, not days.
      </p>
      <div className="flex gap-6 mt-4">
        <span>⭐ 336 Stars</span>
        <span>🍴 68 Forks</span>
        <span>🟦 JavaScript</span>
      </div>
    </div>
  );
}
