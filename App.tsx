import React, { useState } from 'react';
import { AppTab, UserProfile, FacebookPage } from './types';
import Sidebar from './components/Sidebar';
import HomeView from './components/views/HomeView';
import ContactsView from './components/views/ContactsView';
import AutomationView from './components/views/AutomationView';
import LiveChatView from './components/views/LiveChatView';
import SettingsView from './components/views/SettingsView';
import LoginView from './components/views/LoginView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.HOME);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [pages, setPages] = useState<FacebookPage[]>([]);
  const [activePage, setActivePage] = useState<FacebookPage | null>(null);

  const handleLoginSuccess = (loggedInUser: UserProfile, managedPages: FacebookPage[]) => {
      setUser(loggedInUser);
      setPages(managedPages);
      if (managedPages.length > 0) {
          setActivePage(managedPages[0]);
      }
  };

  const handleLogout = () => {
      setUser(null);
      setPages([]);
      setActivePage(null);
      setActiveTab(AppTab.HOME);
  };

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.HOME:
        return <HomeView connectedPagesCount={pages.length} user={user} />;
      case AppTab.CONTACTS:
        return <ContactsView />;
      case AppTab.AUTOMATION:
        return <AutomationView />;
      case AppTab.LIVE_CHAT:
        return <LiveChatView />;
      case AppTab.BROADCASTING:
        return <div className="p-8 text-center text-gray-500">Broadcasting feature coming soon.</div>;
      case AppTab.SETTINGS:
        return <SettingsView activePage={activePage} />;
      default:
        return <HomeView connectedPagesCount={pages.length} user={user} />;
    }
  };

  if (!user) {
      return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900 overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        user={user}
        pages={pages}
        activePage={activePage}
        onPageChange={setActivePage}
        onLogout={handleLogout}
      />
      
      <main className="flex-1 h-full overflow-auto">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
