import { useState } from "react";
import RepoHeader from "../components/RepoHeader";
import Tabs from "../components/Tabs";
import DirectoryView from "../components/DirectoryView";
import FileMap from "../components/FileMap";
import ContextBuilder from "../components/ContextBuilder";
import IssueBox from "../components/IssueBox";
import ContributorsBox from "../components/ContributorsBox";
import RepoQA from "../components/RepoQA";
import GenerateReadme from "../components/GenerateReadme";
import RepoGraph from "../components/RepoGraph";
import TimeLine from "../components/TimeLine";
import RepoSummary from "../components/RepoSummary";

export default function RepoPage({graphData , repoInfo, directoryData,repourl}) {
  const [activeTab, setActiveTab] = useState("Directory");
  const [activePage, setActivePage] = useState("repo");
  const renderTab = () => {
    switch (activeTab) {
      case "Directory": return <DirectoryView directoryData={directoryData} />;
      case "File Map": return <RepoGraph graphData={graphData} />;
      case "Timeline":return <TimeLine repourl={repourl}></TimeLine>;
      case "Insights":return <RepoSummary defaultUrl={repourl}> </RepoSummary>;
      default: return <div className="text-gray-400">Coming soon...</div>;
    }
  };
   if (activePage === "repoQA") {
    return <RepoQA repourl={repourl} setActivePage={setActivePage} />;
  }
  if(activePage==="generateReadme"){
    return <GenerateReadme repourl={repourl} setActivePage={setActivePage}/>
  }
  return (
    <div className="min-h-screen bg-gray-950 text-white bg-polka bg-polka">
      <div className="container mx-auto px-8 py-6 grid grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="col-span-2">
          <RepoHeader repoInfo={repoInfo} />
          <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
          {renderTab()}
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <ContextBuilder setActivePage={setActivePage}/>
          <IssueBox repoInfo={repoInfo}/>
          <ContributorsBox repoInfo={repoInfo}/>
        </div>
      </div>
    </div>
  );
}
