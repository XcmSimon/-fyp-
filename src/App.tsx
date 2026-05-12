import { AnimatePresence } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import { SiteLineWavesBackground } from "./components/LineWaves";
import HomePage from "./pages/HomePage";
import StudentPortalPage from "./pages/StudentPortalPage";

export default function App() {
  const location = useLocation();
  const isAssignmentDetail =
    location.pathname === "/portal" && new URLSearchParams(location.search).get("view") === "assignment";

  return (
    <div className="relative min-h-screen bg-[#050504] text-unsw-paper">
      {!isAssignmentDetail ? <SiteLineWavesBackground /> : null}
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname + location.search}>
            <Route path="/" element={<HomePage />} />
            <Route path="/portal" element={<StudentPortalPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </AnimatePresence>
      </div>
    </div>
  );
}
