//import React from "react";
import { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";

import RepoQA from "./components/RepoQA";
import RepoGraph from "./components/RepoGraph";
import { use, useState } from "react";
import RepoPage from "./pages/RepoPage";
import Hero2 from "./components/Hero2"

//import RepoPage from "./pages/RepoPage";

export default function App() {
  const [graphData, setGraphData] = useState(null);
  const [repoInfo,setRepoInfo]=useState(null);
  const [directoryData, setDirectoryData]=useState(null);
  const[repourl,setrepourl]=useState("")
  return (
    <AuthProvider>
      <Header />
     
      {!graphData ? (
        // 🔹 Show Hero2 initially
        <Hero2 setGraphData={setGraphData} setRepoInfo={setRepoInfo} setDirectoryData={setDirectoryData} setrepourl={setrepourl} />
      ) : (
        // 🔹 Show RepoPage + RepoGraph after clicking “Cook”
        <>
      
            <RepoPage graphData={graphData} repoInfo={repoInfo} directoryData={directoryData} repourl={repourl} />
          
        </>
      )}
     
    </AuthProvider>
  );
}


