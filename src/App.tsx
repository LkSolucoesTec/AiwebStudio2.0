import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Header } from "./components/layout/Header";
import { AssistantWidget } from "./components/ui/AssistantWidget";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";
import { useSmoothScroll, scrollToTarget } from "./hooks/useSmoothScroll";
import { HomePage } from "./pages/HomePage";
import { useMotionSystem } from "./hooks/useMotionSystem";
import "./styles/motion.css";
import type { Language } from "./types/site";
import { SocialLinks } from "../ui/SocialLinks";
import "./styles/aura.css";

const CaseStudyPage = lazy(() => import("./pages/CaseStudyPage").then((module) => ({ default: module.CaseStudyPage })));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage").then((module) => ({ default: module.PrivacyPage })));

function RouteEffects() {
  const location = useLocation();
  useEffect(() => {
    scrollToTarget(0, true);
  }, [location.pathname]);
  return null;
}

function AppShell() {
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem("aiws-language") as Language) || "pt");
  const [activeSection, setActiveSection] = useState("hero");
  const [assistantSignal, setAssistantSignal] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const location = useLocation();

  useSmoothScroll(reducedMotion, location.pathname);

  useEffect(() => {
    localStorage.setItem("aiws-language", language);
    document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
  }, [language]);

  const headerActiveSection = useMemo(() => (location.pathname === "/" ? activeSection : "projects"), [activeSection, location.pathname]);

  return (
    <div className="site-root">
      <RouteEffects />
      <Header activeSection={headerActiveSection} language={language} onLanguageChange={setLanguage} />
      <main>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                language={language}
                reducedMotion={reducedMotion}
                onAssistantOpen={() => setAssistantSignal((value) => value + 1)}
                onActiveSectionChange={setActiveSection}
              />
            }
          />
          <Route
            path="/projects/:slug"
            element={
              <Suspense fallback={<div className="route-loading">Loading…</div>}>
                <CaseStudyPage language={language} />
              </Suspense>
            }
          />
          <Route
            path="/privacy"
            element={
              <Suspense fallback={<div className="route-loading">Loading…</div>}>
                <PrivacyPage language={language} />
              </Suspense>
            }
          />
        </Routes>
      </main>
      <AssistantWidget language={language} openSignal={assistantSignal} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
