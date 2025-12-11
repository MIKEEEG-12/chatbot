import React, { useState } from 'react';
import { AppTab, UserProfile, FacebookPage } from '../types';
import { 
  Home, Users, Workflow, MessageCircle, Radio, Settings, 
  ChevronDown, User, PlusCircle, LogOut, Check, Zap, Facebook
} from 'lucide-react';

interface SidebarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  user: UserProfile;
  pages: FacebookPage[];
  activePage: FacebookPage | null;
  onPageChange: (page: FacebookPage) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
    activeTab, 
    onTabChange, 
    user, 
    pages, 
    activePage, 
    onPageChange,
    onLogout
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const menuItems = [
    { id: AppTab.HOME, label: 'Home', icon: Home },
    { id: AppTab.CONTACTS, label: 'Contacts', icon: Users },
    { id: AppTab.AUTOMATION, label: 'Automation', icon: Workflow },
    { id: AppTab.LIVE_CHAT, label: 'Live Chat', icon: MessageCircle },
    { id: AppTab.BROADCASTING, label: 'Broadcasting', icon: Radio },
    { id: AppTab.SETTINGS, label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-white text-gray-600 flex flex-col h-screen border-r border-gray-200 shadow-sm font-sans z-30 relative">
      {/* Brand / Page Selector */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-1 mb-4">
           <span className="font-extrabold text-xl text-black tracking-tight">MessengerArch</span>
        </div>
        
        <div className="relative">
            <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`w-full flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors border ${isDropdownOpen ? 'border-blue-200 bg-blue-50' : 'border-transparent hover:border-gray-200'} group`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1877F2] flex items-center justify-center text-white font-bold text-xs relative overflow-hidden shrink-0">
                   {activePage ? activePage.name.charAt(0) : 'P'}
                   <div className="absolute inset-0 bg-black/10"></div>
                </div>
                <div className="text-left overflow-hidden">
                  <div className="text-sm font-semibold text-gray-900 truncate w-32">{activePage ? activePage.name : 'Select Page'}</div>
                </div>
              </div>
              <ChevronDown size={14} className={`text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
                <div className="absolute top-full left-0 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in-down">
                    <div className="p-2 border-b border-gray-100">
                        <div className="text-xs font-bold text-gray-400 uppercase px-2 mb-2 mt-1">Your Pages</div>
                        <div className="max-h-48 overflow-y-auto">
                            {pages.map(page => (
                                <div 
                                    key={page.id}
                                    onClick={() => {
                                        onPageChange(page);
                                        setIsDropdownOpen(false);
                                    }}
                                    className={`flex items-center justify-between px-2 py-2 rounded-lg cursor-pointer transition-colors ${activePage?.id === page.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                                >
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-[10px] shrink-0 ${activePage?.id === page.id ? 'bg-[#1877F2]' : 'bg-gray-300'}`}>
                                            {page.name.charAt(0)}
                                        </div>
                                        <span className={`text-sm font-medium truncate ${activePage?.id === page.id ? 'text-gray-900' : 'text-gray-600'}`}>{page.name}</span>
                                    </div>
                                    {activePage?.id === page.id && <Check size={14} className="text-blue-600 shrink-0" />}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="p-1">
                        <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                            <PlusCircle size={16} />
                            Connect New Page
                        </button>
                        <div className="h-px bg-gray-100 my-1"></div>
                        <button 
                            onClick={onLogout}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4 space-y-1 px-3">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === item.id
                ? 'text-[#00A651] bg-[#00A651]/10' // ManyChat Green style
                : 'hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <item.icon size={20} className={activeTab === item.id ? 'text-[#00A651]' : 'text-gray-400'} strokeWidth={activeTab === item.id ? 2.5 : 2} />
            {item.label}
          </button>
        ))}
      </div>

      {/* Bottom User / Stats */}
      <div className="p-4 border-t border-gray-100 space-y-4 mb-2">
        {/* Profile */}
        <div className="flex items-center gap-3 px-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
            <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full border border-gray-200" />
            <div className="overflow-hidden">
                <div className="text-sm font-medium text-gray-900 truncate">{user.name}</div>
                <div className="text-[10px] text-gray-400 truncate">{user.email}</div>
            </div>
        </div>
      </div>
      
      {/* Overlay to close dropdown */}
      {isDropdownOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)}></div>
      )}
    </div>
  );
};

export default Sidebar;
