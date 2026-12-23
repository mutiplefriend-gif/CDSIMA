import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell.js';
import { LazyRoute } from './components/layout/RouteBoundary.js';
import { MAIN_NAV_ITEMS } from './config/navigation.js';
import { AuthProvider } from './features/auth/AuthContext.js';
import { ProtectedRoute, RoleGuard } from './features/auth/RouteGuards.js';
import { ThemeProvider } from './features/theme/ThemeContext.js';
import { HomePage } from './pages/HomePage.js';
import { ModuleBlueprintPage } from './pages/ModuleBlueprintPage.js';

// Route-level code splitting: heavy academies & secondary routes load on demand.
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage.js').then((m) => ({ default: m.DashboardPage })),
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage.js').then((m) => ({ default: m.ProfilePage })),
);
const CdsPage = lazy(() =>
  import('./pages/CdsPage.js').then((m) => ({ default: m.CdsPage })),
);
const MathPage = lazy(() =>
  import('./pages/MathPage.js').then((m) => ({ default: m.MathPage })),
);
const EnglishPage = lazy(() =>
  import('./pages/EnglishPage.js').then((m) => ({ default: m.EnglishPage })),
);
const GkPage = lazy(() =>
  import('./pages/GkPage.js').then((m) => ({ default: m.GkPage })),
);
const CurrentAffairsPage = lazy(() =>
  import('./pages/CurrentAffairsPage.js').then((m) => ({ default: m.CurrentAffairsPage })),
);
const DefencePage = lazy(() =>
  import('./pages/DefencePage.js').then((m) => ({ default: m.DefencePage })),
);
const PyqPage = lazy(() =>
  import('./pages/PyqPage.js').then((m) => ({ default: m.PyqPage })),
);
const PracticePage = lazy(() =>
  import('./pages/PracticePage.js').then((m) => ({ default: m.PracticePage })),
);
const MockTestsPage = lazy(() =>
  import('./pages/MockTestsPage.js').then((m) => ({ default: m.MockTestsPage })),
);
const SsbPage = lazy(() =>
  import('./pages/SsbPage.js').then((m) => ({ default: m.SsbPage })),
);
const FitnessPage = lazy(() =>
  import('./pages/FitnessPage.js').then((m) => ({ default: m.FitnessPage })),
);
const MedicalPage = lazy(() =>
  import('./pages/MedicalPage.js').then((m) => ({ default: m.MedicalPage })),
);
const ImaPage = lazy(() =>
  import('./pages/ImaPage.js').then((m) => ({ default: m.ImaPage })),
);
const PlannerPage = lazy(() =>
  import('./pages/PlannerPage.js').then((m) => ({ default: m.PlannerPage })),
);
const RevisionPage = lazy(() =>
  import('./pages/RevisionPage.js').then((m) => ({ default: m.RevisionPage })),
);
const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage.js').then((m) => ({ default: m.AnalyticsPage })),
);
const ResourcesPage = lazy(() =>
  import('./pages/ResourcesPage.js').then((m) => ({ default: m.ResourcesPage })),
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage.js').then((m) => ({ default: m.NotificationsPage })),
);
const AdminCmsPage = lazy(() =>
  import('./pages/AdminCmsPage.js').then((m) => ({ default: m.AdminCmsPage })),
);
const QaDashboardPage = lazy(() =>
  import('./pages/QaDashboardPage.js').then((m) => ({ default: m.QaDashboardPage })),
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage.js').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage.js').then((m) => ({ default: m.RegisterPage })),
);
const SearchPage = lazy(() =>
  import('./pages/UtilityPages.js').then((m) => ({ default: m.SearchPage })),
);
const MentorPage = lazy(() =>
  import('./pages/UtilityPages.js').then((m) => ({ default: m.MentorPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/UtilityPages.js').then((m) => ({ default: m.NotFoundPage })),
);

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/auth/login"
            element={
              <LazyRoute label="Sign In">
                <LoginPage />
              </LazyRoute>
            }
          />
          <Route
            path="/auth/register"
            element={
              <LazyRoute label="Create Account">
                <RegisterPage />
              </LazyRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <LazyRoute label="Dashboard">
                  <DashboardPage />
                </LazyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <LazyRoute label="Profile & Settings">
                  <ProfilePage />
                </LazyRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/cds"
            element={
              <LazyRoute label="CDS Examination Encyclopedia">
                <CdsPage />
              </LazyRoute>
            }
          />
          <Route
            path="/cds/:section"
            element={
              <LazyRoute label="CDS Examination Encyclopedia">
                <CdsPage />
              </LazyRoute>
            }
          />
          <Route
            path="/mathematics"
            element={
              <LazyRoute label="Mathematics Academy">
                <MathPage />
              </LazyRoute>
            }
          />
          <Route
            path="/mathematics/:section"
            element={
              <LazyRoute label="Mathematics Academy">
                <MathPage />
              </LazyRoute>
            }
          />
          <Route
            path="/english"
            element={
              <LazyRoute label="English Academy">
                <EnglishPage />
              </LazyRoute>
            }
          />
          <Route
            path="/english/:section"
            element={
              <LazyRoute label="English Academy">
                <EnglishPage />
              </LazyRoute>
            }
          />
          <Route
            path="/gk"
            element={
              <LazyRoute label="General Knowledge Academy">
                <GkPage />
              </LazyRoute>
            }
          />
          <Route
            path="/gk/:section"
            element={
              <LazyRoute label="General Knowledge Academy">
                <GkPage />
              </LazyRoute>
            }
          />
          <Route
            path="/current-affairs"
            element={
              <LazyRoute label="Current Affairs Academy">
                <CurrentAffairsPage />
              </LazyRoute>
            }
          />
          <Route
            path="/current-affairs/:section"
            element={
              <LazyRoute label="Current Affairs Academy">
                <CurrentAffairsPage />
              </LazyRoute>
            }
          />
          <Route
            path="/defence"
            element={
              <LazyRoute label="Defence Knowledge Academy">
                <DefencePage />
              </LazyRoute>
            }
          />
          <Route
            path="/defence/:section"
            element={
              <LazyRoute label="Defence Knowledge Academy">
                <DefencePage />
              </LazyRoute>
            }
          />
          <Route
            path="/pyq"
            element={
              <LazyRoute label="Previous Year Questions">
                <PyqPage />
              </LazyRoute>
            }
          />
          <Route
            path="/practice"
            element={
              <LazyRoute label="Practice Questions">
                <PracticePage />
              </LazyRoute>
            }
          />
          <Route
            path="/mock-tests"
            element={
              <LazyRoute label="Mock Tests">
                <MockTestsPage />
              </LazyRoute>
            }
          />
          {[
            '/ssb',
            '/ssb/overview',
            '/ssb/olq',
            '/ssb/oir',
            '/ssb/oir/practice',
            '/ssb/ppdt',
            '/ssb/ppdt/practice',
            '/ssb/psychology',
            '/ssb/psychology/tat',
            '/ssb/psychology/wat',
            '/ssb/psychology/srt',
            '/ssb/psychology/sdt',
            '/ssb/psychology/history',
            '/ssb/psychology/review/:attemptId',
            '/ssb/gto',
            '/ssb/gto/gd',
            '/ssb/gto/gpe',
            '/ssb/gto/pgt',
            '/ssb/gto/hgt',
            '/ssb/gto/individual-obstacles',
            '/ssb/gto/command-task',
            '/ssb/gto/snake-race',
            '/ssb/gto/lecturette',
            '/ssb/gto/fgt',
            '/ssb/gto/resources',
            '/ssb/gto/history',
            '/ssb/gto/review/:attemptId',
            '/ssb/interview',
            '/ssb/interview/piq',
            '/ssb/interview/piq/review',
            '/ssb/interview/personal',
            '/ssb/interview/defence-awareness',
            '/ssb/interview/current-affairs',
            '/ssb/interview/situational',
            '/ssb/interview/rapid-fire',
            '/ssb/interview/mock',
            '/ssb/interview/history',
            '/ssb/interview/review/:attemptId',
            '/ssb/interview/conference',
            '/ssb/conference',
            '/ssb/resources',
          ].map((ssbPath) => (
            <Route
              key={ssbPath}
              path={ssbPath}
              element={
                <LazyRoute label="SSB Preparation">
                  <SsbPage />
                </LazyRoute>
              }
            />
          ))}

          <Route path="/fitness" element={<LazyRoute label="Physical Fitness"><FitnessPage /></LazyRoute>} />
          <Route path="/medical" element={<LazyRoute label="Medical Awareness"><MedicalPage /></LazyRoute>} />
          <Route path="/ima" element={<LazyRoute label="IMA Academy"><ImaPage /></LazyRoute>} />
          <Route path="/army" element={<LazyRoute label="Indian Army Knowledge"><ImaPage /></LazyRoute>} />
          <Route path="/planner" element={<LazyRoute label="Study Planner"><PlannerPage /></LazyRoute>} />
          <Route path="/revision" element={<LazyRoute label="Revision Centre"><RevisionPage /></LazyRoute>} />
          <Route path="/analytics" element={<LazyRoute label="Performance Analytics"><AnalyticsPage /></LazyRoute>} />
          <Route path="/resources" element={<LazyRoute label="Resource Library"><ResourcesPage /></LazyRoute>} />
          <Route path="/notifications" element={<LazyRoute label="Notifications"><NotificationsPage /></LazyRoute>} />

          {MAIN_NAV_ITEMS.filter(
            (item) =>
              ![
                '/',
                '/profile',
                '/dashboard',
                '/cds',
                '/mathematics',
                '/english',
                '/gk',
                '/current-affairs',
                '/defence',
                '/pyq',
                '/practice',
                '/mock-tests',
                '/ssb',
                '/ssb/oir',
                '/ssb/ppdt',
                '/ssb/psychology',
                '/ssb/gto',
                '/ssb/interview',
                '/ssb/conference',
                '/ssb/olq',
                '/fitness',
                '/medical',
                '/ima',
                '/army',
                '/planner',
                '/revision',
                '/analytics',
                '/resources',
                '/notifications',
              ].includes(item.path),
          ).map((item) => (
            <Route
              key={item.id}
              path={item.path}
              element={<ModuleBlueprintPage item={item} />}
            />
          ))}

          <Route
            path="/search"
            element={
              <LazyRoute label="Global Search">
                <SearchPage />
              </LazyRoute>
            }
          />
          <Route
            path="/mentor"
            element={
              <LazyRoute label="AI Mentor">
                <MentorPage />
              </LazyRoute>
            }
          />
          <Route
            path="/quality"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['editor', 'admin']}>
                  <LazyRoute label="QA Dashboard">
                    <QaDashboardPage />
                  </LazyRoute>
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/qa"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['editor', 'admin']}>
                  <LazyRoute label="QA Dashboard">
                    <QaDashboardPage />
                  </LazyRoute>
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['editor', 'admin']}>
                  <LazyRoute label="Admin CMS">
                    <AdminCmsPage />
                  </LazyRoute>
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <LazyRoute label="Page Not Found">
                <NotFoundPage />
              </LazyRoute>
            }
          />
        </Routes>
      </AppShell>
      </AuthProvider>
    </ThemeProvider>
  );
}
