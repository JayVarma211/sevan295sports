import { Navigate, Route, Routes } from "react-router-dom";

import { AdminLayout } from "@/components/admin/admin-layout";
import { AppSplash } from "@/components/animations/app-splash";
import { RequireAuth, RequireStaff } from "@/components/auth/require-auth";
import { SiteLayout } from "@/components/layout/site-layout";
import { AboutPage } from "@/pages/about";
import { BharatArmyPage } from "@/pages/about/bharat-army";
import { CareersPage } from "@/pages/about/careers";
import { LeadershipPage } from "@/pages/about/leadership";
import { SportEventsPage } from "@/pages/about/sport-events";
import { AdminLoginPage } from "@/pages/admin-login";
import { AdminAuditPage } from "@/pages/admin/audit";
import { AdminDashboardPage } from "@/pages/admin/dashboard";
import { AdminFeesPage } from "@/pages/admin/fees";
import { AdminImagesPage } from "@/pages/admin/images";
import { AdminInquiriesPage } from "@/pages/admin/inquiries";
import { AdminMatchesPage } from "@/pages/admin/matches";
import { AdminNewsPage } from "@/pages/admin/news";
import { AdminPlayersPage } from "@/pages/admin/players";
import { AdminRegistrationsPage } from "@/pages/admin/registrations";
import { AdminScorersPage } from "@/pages/admin/scorers";
import { AdminScoringPage } from "@/pages/admin/scoring";
import { AdminScoringMatchPage } from "@/pages/admin/scoring-match";
import { AdminTeamsPage } from "@/pages/admin/teams";
import { AdminTournamentsPage } from "@/pages/admin/tournaments";
import { AdminUsersPage } from "@/pages/admin/users";
import { BaplPage } from "@/pages/bapl";
import { BaplTournamentsPage } from "@/pages/bapl-tournaments";
import { ContactPage } from "@/pages/contact";
import { DashboardPage } from "@/pages/dashboard";
import { DashboardIdCardPage } from "@/pages/dashboard-id-card";
import { DashboardProfilePage } from "@/pages/dashboard-profile";
import { EventDetailPage } from "@/pages/event-detail";
import { HomePage } from "@/pages/home";
import { LeagueDetailPage } from "@/pages/league-detail";
import { LivePage } from "@/pages/live";
import { LoginPage } from "@/pages/login";
import { MatchCentrePage } from "@/pages/match-centre";
import { NewsPage } from "@/pages/news";
import { NewsDetailPage } from "@/pages/news-detail";
import { NotFoundPage } from "@/pages/not-found";
import { PlayerDetailPage } from "@/pages/player-detail";
import { PlayersPage } from "@/pages/players";
import { RegisterPage } from "@/pages/register";
import { ServiceDetailPage } from "@/pages/services/service-detail";
import { ServicesPage } from "@/pages/services";
import { StatsPage } from "@/pages/stats";
import { TeamsPage } from "@/pages/teams";
import { TournamentDetailPage } from "@/pages/tournament-detail";
import { TournamentsPage } from "@/pages/tournaments";

export default function App() {
  return (
    <>
      <AppSplash />
      <Routes>
        <Route path="admin/login" element={<AdminLoginPage />} />

        <Route
          path="admin"
          element={
            <RequireStaff>
              <AdminLayout />
            </RequireStaff>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="tournaments" element={<AdminTournamentsPage />} />
          <Route path="players" element={<AdminPlayersPage />} />
          <Route path="teams" element={<AdminTeamsPage />} />
          <Route path="matches" element={<AdminMatchesPage />} />
          <Route path="scoring" element={<AdminScoringPage />} />
          <Route path="scoring/:matchId" element={<AdminScoringMatchPage />} />
          <Route path="registrations" element={<AdminRegistrationsPage />} />
          <Route path="scorers" element={<AdminScorersPage />} />
          <Route path="fees" element={<AdminFeesPage />} />
          <Route path="images" element={<AdminImagesPage />} />
          <Route path="news" element={<AdminNewsPage />} />
          <Route path="inquiries" element={<AdminInquiriesPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="audit" element={<AdminAuditPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>

      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />

        <Route path="tournaments" element={<TournamentsPage />} />
        <Route path="tournaments/:slug" element={<TournamentDetailPage />} />
        <Route path="live" element={<LivePage />} />
        <Route path="matches/:matchId" element={<MatchCentrePage />} />
        <Route path="teams" element={<TeamsPage />} />
        <Route path="players" element={<PlayersPage />} />
        <Route path="players/:playerId" element={<PlayerDetailPage />} />
        <Route path="stats" element={<StatsPage />} />

        <Route path="about" element={<AboutPage />} />
        <Route path="about/sport-events" element={<SportEventsPage />} />
        <Route path="about/leadership" element={<LeadershipPage />} />
        <Route path="about/bharat-army" element={<BharatArmyPage />} />
        <Route path="about/careers" element={<CareersPage />} />

        <Route path="services" element={<ServicesPage />} />
        <Route path="services/:slug" element={<ServiceDetailPage />} />

        <Route path="bapl" element={<BaplPage />} />
        <Route path="bapl/leagues/:slug" element={<LeagueDetailPage />} />
        <Route path="bapl/tournaments" element={<BaplTournamentsPage />} />

        <Route path="news" element={<NewsPage />} />
        <Route path="news/:slug" element={<NewsDetailPage />} />
        <Route path="events/:slug" element={<EventDetailPage />} />
        <Route path="contact" element={<ContactPage />} />

        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route
          path="dashboard"
          element={
            <RequireAuth>
              <DashboardPage />
            </RequireAuth>
          }
        />
        <Route
          path="dashboard/profile"
          element={
            <RequireAuth>
              <DashboardProfilePage />
            </RequireAuth>
          }
        />
        <Route
          path="dashboard/id-card"
          element={
            <RequireAuth>
              <DashboardIdCardPage />
            </RequireAuth>
          }
        />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
