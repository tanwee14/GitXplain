export default function Tabs({ activeTab, setActiveTab }) {
  const tabs = ["Directory", "File Map", "Timeline", "Issues", "Insights"];
  return (
    <div className="flex space-x-6 text-gray-300 border-b border-gray-700 pb-2 mb-4">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`pb-1 transition ${
            activeTab === tab
              ? "border-b-2 border-yellow-400 text-white"
              : "hover:text-yellow-300"
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
