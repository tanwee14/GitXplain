export default function ContributorsBox({ repoInfo }) {
  if (!repoInfo || !repoInfo.top_contributors) {
    return (
      <div className="border-2 border-gray-700 rounded-xl shadow-md bg-gray-800 p-4 text-gray-200">
        <h2 className="font-semibold mb-2">👥 Contributors</h2>
        <p className="text-gray-400">Loading contributors...</p>
      </div>
    );
  }

  const contributors = repoInfo.top_contributors;

  return (
    <div className="border-2 border-gray-700 rounded-xl shadow-md bg-gray-800 p-4 text-gray-200">
      <h2 className="font-semibold mb-3">
        👥 Contributors ({contributors.length})
      </h2>

      <ul className="space-y-2">
        {contributors.map((contributor, index) => (
          <li
            key={index}
            className="flex justify-between bg-gray-900 rounded-lg p-2 hover:bg-gray-700 transition"
          >
            <span className="font-medium text-gray-100">
              {contributor.name}
            </span>
            <span className="text-gray-400">
              {contributor.contributions.toLocaleString()} commits
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
