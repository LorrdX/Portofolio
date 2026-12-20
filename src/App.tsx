import { MotionConfig } from "motion/react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { TransitionProvider } from "./transition/TransitionContext";
import { PageTransitionOverlay } from "./transition/PageTransitionOverlay";
import { SfxProvider } from "./context/SfxContext";
import { SfxToggle } from "./components/SfxToggle";
import { HomePage } from "./pages/HomePage";
import { MenuPage } from "./pages/MenuPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SkillsPage } from "./pages/SkillsPage";
import { ContactPage } from "./pages/ContactPage";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <TransitionProvider>
        <SfxProvider>
          <PageTransitionOverlay />
          <SfxToggle />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SfxProvider>
      </TransitionProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
