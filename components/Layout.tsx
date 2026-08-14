import { MainNav } from "./main-nav";
import { ReactNode, useEffect } from "react";
import { useRouter } from "next/router";
import { useCourse } from "../contexts/CourseContext";
import { isRouteAllowed } from "../utils/routeAccess";
import PageHelp from "./page-help";

interface LayoutProps {
  children: ReactNode;
}
//  navbar oben fixieren und Inhalt darunter anzeigen
const Layout = ({ children }: LayoutProps) => {
  const router = useRouter();
  const { selectedRole, loading } = useCourse();

  // die aktive Rolle überprüfen und seiten die nicht zugelassen sind nicht öffnen
  useEffect(() => {
    if (loading) return;
    if (!isRouteAllowed(selectedRole, router.pathname)) {
      router.replace("/");
    }
  }, [loading, selectedRole, router.pathname]);

  return (
    <>
      <header style={{ position: "sticky", top: 0, width: "100%", zIndex: 50, backgroundColor: "white" }}>
        <MainNav />
      </header>
      <main className="pt-16" style={{ paddingTop: "80px" }}>
        {children}
      </main>
      {/* Kurze Seiten-Hilfe (Fragezeichen unten rechts) */}
      <PageHelp />
    </>
  );
};

export default Layout;
