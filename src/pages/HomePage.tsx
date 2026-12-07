
import { scrollToTarget } from "../hooks/useSmoothScroll";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { homeSeo } from "../data/site";
import { useActiveSection } from "../hooks/useActiveSection";
import { useSeo } from "../hooks/useSeo";
import type { Language } from "../types/site";

import { Footer } from "../components/layout/Footer";
import { Modal } from "../components/ui/Modal";

import { HeroSection } from "../components/sections/HeroSection";
import { ManifestoSection } from "../components/sections/ManifestoSection";
import { SolutionsSection } from "../components/sections/SolutionsSection";
import { ProjectsSection } from "../components/sections/ProjectsSection";
import { ProcessSection } from "../components/sections/ProcessSection";
import { LabSection } from "../components/sections/LabSection";
import { StudioSection } from "../components/sections/StudioSection";
import { CareSection } from "../components/sections/CareSection";
import { BuilderSection } from "../components/sections/BuilderSection";
import { ContactSection } from "../components/sections/ContactSection";

const navSectionIds = [
  "hero",
  "solutions",
  "projects",
  "process",
  "lab",
  "care",
  "studio",
];

type HomePageProps = {
  language: Language;
  reducedMotion: boolean;
  onAssistantOpen: () => void;
  onActiveSectionChange: (value: string) => void;
};

export function HomePage({
  language,
  reducedMotion,
  onAssistantOpen,
  onActiveSectionChange,
}: HomePageProps) {

  const [showreelOpen, setShowreelOpen] = useState(false);
  const activeSection = useActiveSection(navSectionIds);
  const location = useLocation();

  // ==========================================
  // SEO
  // ==========================================

  useSeo({
    ...homeSeo[language],
    lang: language === "pt" ? "pt-BR" : "en",
  });

  // ==========================================
  // ACTIVE SECTION
  // ==========================================

  useEffect(() => {
    onActiveSectionChange(activeSection);
  }, [activeSection, onActiveSectionChange]);

  // ==========================================
  // ROUTE AND ANCHOR NAVIGATION
  // ==========================================

  useEffect(() => {
    const targetId =
      (location.state as { scrollTo?: string } | null)?.scrollTo ??
      location.hash.replace("#", "");

    if (!targetId) return;

    const target = document.getElementById(targetId);

    if (target) {
      const timer = window.setTimeout(
        () => scrollToTarget(targetId),
        60
      );

      return () => window.clearTimeout(timer);
    }
  }, [location.hash, location.state]);

  // ==========================================
  // HOMEPAGE
  // ==========================================

  return (
    <>
      <HeroSection
        language={language}
        reducedMotion={reducedMotion}
        onShowreelOpen={() => setShowreelOpen(true)}
      />

      <ManifestoSection
        language={language}
        reducedMotion={reducedMotion}
      />

      <SolutionsSection language={language} />

      <ProjectsSection
        language={language}
        reducedMotion={reducedMotion}
      />

      <ProcessSection
        language={language}
        reducedMotion={reducedMotion}
      />

      <LabSection language={language} />

      <StudioSection language={language} />

      <CareSection language={language} />

      <BuilderSection language={language} />

      <ContactSection
        language={language}
        onOpenAssistant={onAssistantOpen}
      />

      <Footer language={language} />

      <Modal
        open={showreelOpen}
        onClose={() => setShowreelOpen(false)}
        title={
          language === "pt"
            ? "Showreel em preparação"
            : "Showreel in progress"
        }
      >
        <p>
          {language === "pt"
            ? "O showreel definitivo ainda não foi conectado a esta versão. A estrutura do modal está pronta para receber um vídeo local em public/assets/videos/showreel.mp4 sem alterar a interface."
            : "The final showreel has not been connected to this version yet. The modal structure is ready to receive a local video in public/assets/videos/showreel.mp4 without changing the interface."}
        </p>
      </Modal>
    </>
  );
}
