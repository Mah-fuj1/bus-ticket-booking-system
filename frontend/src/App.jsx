import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import RoleGuard from './components/RoleGuard';
import AppLayout from './components/AppLayout';
import Header from './components/Header';
import Footer from './components/Footer';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SearchPage from './pages/SearchPage';
import FaqPage from './pages/FaqPage';
import BranchLocationsPage from './pages/BranchLocationsPage';
import ContactUsPage from './pages/ContactUsPage';
import BookingPage from './pages/BookingPage';
import MyTicketsPage from './pages/MyTicketsPage';
import ProfilePage from './pages/ProfilePage';
import { BusesPage, RoutesPage } from './pages/CrudPages';
import TripsPage from './pages/TripsPage';
import SeatMapPage from './pages/SeatMapPage';
import ExpensesPage from './pages/ExpensesPage';
import TicketsPage from './pages/TicketsPage';
import ScannerPage from './pages/ScannerPage';
import CancellationsPage from './pages/CancellationsPage';
import UsersPage from './pages/UsersPage';
import GpsPage from './pages/GpsPage';

const STAFF = ['super_admin', 'admin', 'receptionist'];
const ADMIN = ['super_admin', 'admin'];
const SUPER = ['super_admin'];
const ALL_AUTH = ['super_admin', 'admin', 'receptionist', 'passenger'];

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <Routes>
          {/* Public without Sidebar/Padding */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Public Pages with standard body padding but NO sidebar */}
          <Route element={<div className="page-body" style={{ minHeight: 'calc(100vh - var(--header-height))' }}><Outlet /></div>}>
            <Route path="/search" element={<SearchPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/branches" element={<BranchLocationsPage />} />
            <Route path="/contact" element={<ContactUsPage />} />
            <Route path="/book/:tripId" element={<BookingPage />} />
            <Route path="/cancellations" element={<CancellationsPage />} />
          </Route>

          {/* App Shell (with Sidebar) for Staff only */}
          <Route element={<AppLayout />}>
            {/* Staff */}
            <Route path="/dashboard" element={<RoleGuard roles={STAFF}><DashboardPage /></RoleGuard>} />
            <Route path="/my-tickets" element={<RoleGuard roles={ALL_AUTH}><MyTicketsPage /></RoleGuard>} />
            <Route path="/profile" element={<RoleGuard roles={ALL_AUTH}><ProfilePage /></RoleGuard>} />
            <Route path="/trips" element={<RoleGuard roles={STAFF}><TripsPage /></RoleGuard>} />
            <Route path="/trips/:tripId/seats" element={<RoleGuard roles={STAFF}><SeatMapPage /></RoleGuard>} />
            <Route path="/trips/:tripId/expenses" element={<RoleGuard roles={ADMIN}><ExpensesPage /></RoleGuard>} />
            <Route path="/tickets" element={<RoleGuard roles={STAFF}><TicketsPage /></RoleGuard>} />
            <Route path="/tickets/scan" element={<RoleGuard roles={STAFF}><ScannerPage /></RoleGuard>} />
            <Route path="/gps" element={<RoleGuard roles={STAFF}><GpsPage /></RoleGuard>} />

            {/* Admin */}
            <Route path="/buses" element={<RoleGuard roles={ADMIN}><BusesPage /></RoleGuard>} />
            <Route path="/routes" element={<RoleGuard roles={ADMIN}><RoutesPage /></RoleGuard>} />
            <Route path="/reports" element={<RoleGuard roles={ADMIN}><DashboardPage /></RoleGuard>} />

            {/* Super Admin */}
            <Route path="/users" element={<RoleGuard roles={SUPER}><UsersPage /></RoleGuard>} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
        <Footer />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#f43f5e', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
