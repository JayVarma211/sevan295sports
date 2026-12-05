import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { HelpChatWidget } from "@/components/chat/help-chat";
import { ProfileCompletionBanner } from "@/components/dashboard/profile-completion-banner";
import { ApiStatusBanner } from "@/components/layout/api-status-banner";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { PageTransition } from "@/components/layout/page-transition";
import { RouteSeo } from "@/components/seo/route-seo";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return null;
}

export function SiteLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy-900"
      >
        Skip to content
      </a>
      <Navbar />
      <ApiStatusBanner />
      <ProfileCompletionBanner />
      <main id="main-content" className="flex-1">
        <PageTransition />
      </main>
      <Footer />
      <HelpChatWidget />
      <ScrollToTop />
      <RouteSeo />
    </div>
  );
}
