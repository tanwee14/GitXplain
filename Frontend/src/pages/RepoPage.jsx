import { useState } from "react";
import RepoHeader from "../components/RepoHeader";
import Tabs from "../components/Tabs";
import DirectoryView from "../components/DirectoryView";
import FileMap from "../components/FileMap";
import ContextBuilder from "../components/ContextBuilder";
import IssueBox from "../components/IssueBox";
import ContributorsBox from "../components/ContributorsBox";

export default function RepoPage() {
  const [activeTab, setActiveTab] = useState("Directory");

  const renderTab = () => {
    switch (activeTab) {
      
      case "Directory":
        return <DirectoryView />;
      case "File Map":
        return <FileMap />;
      default:
        return <div className="text-gray-400">Coming soon...</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white bg-polka">
      <div className="container mx-auto px-8 py-6 grid grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="col-span-2">
          <RepoHeader />
          <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
          {renderTab()}
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <ContextBuilder />
          <IssueBox />
          <ContributorsBox />
        </div>
      </div>
    </div>
  );
}
