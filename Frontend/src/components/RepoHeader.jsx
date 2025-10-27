export default function RepoHeader({ repoInfo }) {
  if (!repoInfo) {
    return (
      <div className="bg-gray-900 text-white shadow-lg border-2 border-gray-700 rounded-xl p-6 mb-6">
        <p className="text-gray-400">Loading repository info...</p>
      </div>
    );
  }

  const {
    owner,
    repository,
    description,
    stars,
    forks,
    languages,
  } = repoInfo;

  // Get the top language (by byte size)
  const topLanguage =
    languages && Object.keys(languages).length > 0
      ? Object.keys(languages).reduce((a, b) =>
          languages[a] > languages[b] ? a : b
        )
      : "N/A";

  return (
    <div className="bg-gray-900 text-white shadow-lg border-2 border-gray-700 rounded-xl p-6 mb-6">
      <h1 className="text-3xl font-semibold">
        {owner} / <span className="text-orange-400">{repository}</span>
      </h1>

      <p className="text-gray-400 mt-2">
        {description || "No description available."}
      </p>

      <div className="flex gap-6 mt-4">
        <span>⭐ {stars?.toLocaleString()} Stars</span>
        <span>🍴 {forks?.toLocaleString()} Forks</span>
        <span>🟦 {topLanguage}</span>
      </div>
    </div>
  );
}
