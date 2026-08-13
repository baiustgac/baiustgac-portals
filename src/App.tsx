import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { Sidebar } from './components/common/Sidebar';
import { TopBar } from './components/common/TopBar';
import { ToastContainer } from './components/common/ToastContainer';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';

// Delegate Pages
import { DashboardPage } from './pages/delegate/DashboardPage';
import { ApplicationPage } from './pages/delegate/ApplicationPage';
import { DelegationMembersPage } from './pages/delegate/DelegationMembersPage';
import { PaymentCentrePage } from './pages/delegate/PaymentCentrePage';
import { AllocationsPage } from './pages/delegate/AllocationsPage';
import { ResourcesPage } from './pages/delegate/ResourcesPage';
import { ResourceDetailPage } from './pages/delegate/ResourceDetailPage';
import { DocumentUploadsPage } from './pages/delegate/DocumentUploadsPage';
import { NotificationsPage } from './pages/delegate/NotificationsPage';
import { MessagesPage } from './pages/delegate/MessagesPage';
import { ProfilePage } from './pages/delegate/ProfilePage';
import { SupportPage } from './pages/delegate/SupportPage';
import { PublicVerificationPage } from './pages/public/PublicVerificationPage';

// Secretariat Pages
import { SecretariatDashboardPage } from './pages/secretariat/SecretariatDashboardPage';
import { ApplicationsManagementPage } from './pages/secretariat/ApplicationsManagementPage';
import { PaymentVerificationPage } from './pages/secretariat/PaymentVerificationPage';
import { AllocationEnginePage } from './pages/secretariat/AllocationEnginePage';
import { BadgesManagementPage } from './pages/secretariat/BadgesManagementPage';
import { CommitteeResourceAdminPage } from './pages/secretariat/CommitteeResourceAdminPage';
import { UserManagementPage } from './pages/secretariat/UserManagementPage';
import { OnSiteCheckInPage } from './pages/secretariat/OnSiteCheckInPage';
import { ReportsAnalyticsPage } from './pages/secretariat/ReportsAnalyticsPage';
import { EbmApplicationsPage } from './pages/secretariat/EbmApplicationsPage';

const AppContent: React.FC = () => {
  const { currentUser, activeRole } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [authMode, setAuthMode] = useState<'LOGIN' | 'SIGNUP'>('LOGIN');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Reset state when user logs out
  useEffect(() => {
    if (!currentUser) {
      setAuthMode('LOGIN');
      setActiveTab('dashboard');
      setIsMobileSidebarOpen(false);
    }
  }, [currentUser]);

  // Adjust activeTab when activeRole changes
  useEffect(() => {
    if (currentUser) {
      const isSec = activeRole === 'SECRETARIAT' || activeRole === 'ADMIN';
      const isSecTab = activeTab.startsWith('sec-');
      if (isSec && !isSecTab && activeTab === 'dashboard') {
        setActiveTab('sec-dashboard');
      } else if (!isSec && isSecTab) {
        setActiveTab('dashboard');
      }
    }
  }, [currentUser, activeRole]);

  const handleAuthSuccess = () => {
    setAuthMode('LOGIN');
    setIsMobileSidebarOpen(false);
    const isSec = activeRole === 'SECRETARIAT' || activeRole === 'ADMIN';
    setActiveTab(isSec ? 'sec-dashboard' : 'dashboard');
  };

  const handleSelectTab = (tab: string) => {
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
  };

  if (!currentUser) {
    if (authMode === 'SIGNUP') {
      return (
        <SignupPage
          onGoToLogin={() => setAuthMode('LOGIN')}
          onSignupSuccess={handleAuthSuccess}
        />
      );
    }
    return (
      <LoginPage
        onGoToSignup={() => setAuthMode('SIGNUP')}
        onLoginSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans text-gray-900">
      {/* Sidebar */}
      <Sidebar
        currentTab={activeTab}
        onSelectTab={handleSelectTab}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <TopBar
          currentTab={activeTab}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onSelectTab={handleSelectTab}
        />

        {/* Page Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* Delegate & Executive Board Routes */}
          {activeTab === 'dashboard' && <DashboardPage onSelectTab={handleSelectTab} />}
          {activeTab === 'application' && <ApplicationPage />}
          {(activeTab === 'delegation' || activeTab === 'delegation-members') && <DelegationMembersPage />}
          {(activeTab === 'payment' || activeTab === 'payment-centre') && <PaymentCentrePage />}
          {activeTab === 'allocations' && <AllocationsPage />}
          {activeTab === 'resources' && <ResourcesPage />}
          {activeTab === 'resource-detail' && <ResourceDetailPage />}
          {activeTab === 'documents' && <DocumentUploadsPage />}
          {activeTab === 'notifications' && <NotificationsPage onSelectTab={handleSelectTab} />}
          {activeTab === 'messages' && <MessagesPage />}
          {(activeTab === 'profile' || activeTab === 'profile-security') && <ProfilePage />}
          {activeTab === 'verify' && <PublicVerificationPage />}
          {activeTab === 'support' && <SupportPage />}

          {/* Secretariat Routes */}
          {activeTab === 'sec-dashboard' && <SecretariatDashboardPage onSelectTab={handleSelectTab} />}
          {activeTab === 'sec-applications' && <ApplicationsManagementPage />}
          {activeTab === 'sec-ebm-apps' && <EbmApplicationsPage />}
          {activeTab === 'sec-payments' && <PaymentVerificationPage />}
          {activeTab === 'sec-allocations' && <AllocationEnginePage />}
          {activeTab === 'sec-badges' && <BadgesManagementPage />}
          {activeTab === 'sec-resources' && <CommitteeResourceAdminPage />}
          {activeTab === 'sec-users' && <UserManagementPage />}
          {activeTab === 'sec-checkin' && <OnSiteCheckInPage />}
          {activeTab === 'sec-reports' && <ReportsAnalyticsPage />}
        </main>
      </div>

      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
