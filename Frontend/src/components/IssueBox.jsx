export default function IssueBox({ repoInfo }) {
  if (!repoInfo) {
    return (
      <div className="border-2 border-gray-700 rounded-xl shadow-md bg-gray-800 p-4 text-gray-200">
        <h2 className="font-semibold mb-2">🌱 Find an Issue to Work On</h2>
        <p className="text-gray-400">Loading issue data...</p>
      </div>
    );
  }

  const openIssues = repoInfo.open_issues || 0;

  return (
    <div className="border-2 border-gray-700 rounded-xl shadow-md bg-gray-800 p-4 text-gray-200">
      <h2 className="font-semibold mb-2">
        🌱 Find an Issue to Work On ({openIssues.toLocaleString()})
      </h2>

      {openIssues > 0 ? (
        <p className="text-gray-300">
          There are currently{" "}
          <span className="text-orange-400 font-semibold">
            {openIssues.toLocaleString()}
          </span>{" "}
          open issues you can explore or contribute to.
        </p>
      ) : (
        <p className="text-gray-400">
          This project doesn't have any open issues right now.
        </p>
      )}
    </div>
  );
}


