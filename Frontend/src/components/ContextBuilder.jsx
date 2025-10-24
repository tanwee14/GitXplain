export default function ContextBuilder() {
  return (
    <div className="border-2 border-gray-700 rounded-xl shadow-md bg-gray-800 p-4 text-gray-200">
      <h2 className="font-semibold mb-2">LLM Context Builder</h2>
      <textarea
        className="w-full h-24 bg-gray-900 border border-gray-600 rounded-md p-2 text-sm"
        placeholder="Click 'Add Context' or 'Create Super Context'..."
      ></textarea>
      <div className="flex gap-3 mt-3">
        <button className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded-md">
          Create Super Context
        </button>
        <button className="bg-gray-600 hover:bg-gray-500 px-4 py-2 rounded-md">
          Copy Context
        </button>
      </div>
    </div>
  );
}
