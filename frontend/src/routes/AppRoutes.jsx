import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';

// Layout & Context
import AppLayout from '../components/layout/AppLayout';
import { WorkspaceProvider } from '../context/WorkspaceContext';
import { useAuth } from '../context/AuthContext';
import RoleGuard from './RoleGuard';

// Landing Page (Preserved)
import LandingPage from '../features/landing/pages/LandingPage';

// Account Workspace Pages
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import FestsPage from '../features/fests/pages/FestsPage';
import StandaloneEventsPage from '../features/standalone-events/pages/StandaloneEventsPage';
import EditorAccessPage from '../features/editor-access/pages/EditorAccessPage';
import AccountSettingsPage from '../features/account-settings/pages/AccountSettingsPage';

// Fest Workspace Pages
import FestOverviewPage from '../features/fests/pages/FestOverviewPage';
import FestEventsPage from '../features/fests/pages/FestEventsPage';
import FestOrdersPage from '../features/fests/pages/FestOrdersPage';
import FestAttendeesPage from '../features/fests/pages/FestAttendeesPage';
import FestTeamPage from '../features/fests/pages/FestTeamPage';
import FestSettingsPage from '../features/fests/pages/FestSettingsPage';

// Child Event Workspace Pages
import EventOverviewPage from '../features/events/pages/EventOverviewPage';
import EventTicketsPage from '../features/events/pages/EventTicketsPage';
import EventOrdersPage from '../features/events/pages/EventOrdersPage';
import EventAttendeesPage from '../features/events/pages/EventAttendeesPage';

// Standalone Event Workspace Pages
import StandaloneOverviewPage from '../features/standalone-events/pages/StandaloneOverviewPage';
import StandaloneTicketsPage from '../features/standalone-events/pages/StandaloneTicketsPage';
import StandaloneOrdersPage from '../features/standalone-events/pages/StandaloneOrdersPage';
import StandaloneAttendeesPage from '../features/standalone-events/pages/StandaloneAttendeesPage';
import StandaloneSettingsPage from '../features/standalone-events/pages/StandaloneSettingsPage';

// Gate check-in (verifier passes)
import FestCheckInPage from '../features/check-in/pages/FestCheckInPage';
import StandaloneCheckInPage from '../features/check-in/pages/StandaloneCheckInPage';

// Volunteer scanner: its code and the QR decoder load only when /scan is opened
const ScannerPage = lazy(() => import('../features/check-in/pages/ScannerPage'));

function DashboardLayoutWrapper() {
  const { isAuthenticated, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-sm font-medium text-[#64748B]">
        Loading NITIC workspace...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <WorkspaceProvider>
      <AppLayout>
        <Outlet />
      </AppLayout>
    </WorkspaceProvider>
  );
}

function DashboardIndexRedirect() {
  return <Navigate to="/app/dashboard" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Landing Page & Modal Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LandingPage />} />
      <Route path="/get-started" element={<LandingPage />} />
      <Route path="/signup" element={<LandingPage />} />
      <Route path="/register" element={<LandingPage />} />

      {/* Gate scanner for volunteers with a verifier pass (no organizer login) */}
      <Route
        path="/scan"
        element={
          <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
            <ScannerPage />
          </Suspense>
        }
      />

      {/* Authenticated Dashboard Application */}
      <Route path="/app" element={<DashboardLayoutWrapper />}>
        <Route index element={<DashboardIndexRedirect />} />

        {/* 1. Account Workspace (Accessible by all users) */}
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="fests" element={<FestsPage />} />
        <Route path="standalone-events" element={<StandaloneEventsPage />} />
        <Route path="editor-access" element={<EditorAccessPage />} />
        <Route path="account-settings" element={<AccountSettingsPage />} />

        {/* 2. Fest Workspace (Owner-only sections) */}
        <Route
          path="fests/:festId/overview"
          element={
            <RoleGuard requiredSection="owner-only">
              <FestOverviewPage />
            </RoleGuard>
          }
        />
        <Route
          path="fests/:festId/events"
          element={
            <RoleGuard requiredSection="owner-only">
              <FestEventsPage />
            </RoleGuard>
          }
        />
        <Route
          path="fests/:festId/orders"
          element={
            <RoleGuard requiredSection="owner-only">
              <FestOrdersPage />
            </RoleGuard>
          }
        />
        <Route
          path="fests/:festId/attendees"
          element={
            <RoleGuard requiredSection="owner-only">
              <FestAttendeesPage />
            </RoleGuard>
          }
        />
        <Route
          path="fests/:festId/team"
          element={
            <RoleGuard requiredSection="owner-only">
              <FestTeamPage />
            </RoleGuard>
          }
        />
        <Route
          path="fests/:festId/check-in"
          element={
            <RoleGuard requiredSection="owner-only">
              <FestCheckInPage />
            </RoleGuard>
          }
        />
        <Route
          path="fests/:festId/settings"
          element={
            <RoleGuard requiredSection="owner-only">
              <FestSettingsPage />
            </RoleGuard>
          }
        />

        {/* 3. Child Event Workspace (Owner-only sections) */}
        <Route
          path="fests/:festId/events/:eventId/overview"
          element={
            <RoleGuard requiredSection="owner-only">
              <EventOverviewPage />
            </RoleGuard>
          }
        />
        <Route
          path="fests/:festId/events/:eventId/tickets"
          element={
            <RoleGuard requiredSection="owner-only">
              <EventTicketsPage />
            </RoleGuard>
          }
        />
        <Route
          path="fests/:festId/events/:eventId/orders"
          element={
            <RoleGuard requiredSection="owner-only">
              <EventOrdersPage />
            </RoleGuard>
          }
        />
        <Route
          path="fests/:festId/events/:eventId/attendees"
          element={
            <RoleGuard requiredSection="owner-only">
              <EventAttendeesPage />
            </RoleGuard>
          }
        />

        {/* 4. Standalone Event Workspace */}
        <Route path="standalone-events/:eventId/overview" element={<StandaloneOverviewPage />} />
        <Route path="standalone-events/:eventId/tickets" element={<StandaloneTicketsPage />} />
        <Route path="standalone-events/:eventId/orders" element={<StandaloneOrdersPage />} />
        <Route path="standalone-events/:eventId/attendees" element={<StandaloneAttendeesPage />} />
        <Route path="standalone-events/:eventId/settings" element={<StandaloneSettingsPage />} />
        <Route path="standalone-events/:eventId/check-in" element={<StandaloneCheckInPage />} />

        {/* 5. Delegated Editor Experience (For external fests) */}
        <Route
          path="editor/fests/:festId/events"
          element={
            <RoleGuard requiredSection="editor-events">
              <FestEventsPage />
            </RoleGuard>
          }
        />
      </Route>

      {/* Fallback to landing page */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
