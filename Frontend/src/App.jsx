import { useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import RepoQA from "./components/RepoQA";
import RepoGraph from "./components/RepoGraph";
import RepoPage from "./pages/RepoPage";
import { AuthProvider } from "./context/AuthContext";

export default function App() {
  const [graphData, setGraphData] = useState(null);

  return (
    <AuthProvider>
      <Header />
      <Hero setGraphData={setGraphData} />
      {graphData && <RepoGraph graphData={graphData} />}
      <RepoQA/>
    </AuthProvider>
  );
}
