import React, { useState } from 'react';
import BackendGenerator from '../BackendGenerator';
import SetupGuide from '../SetupGuide';
import { Settings, Facebook, Code2, BookOpen, Bell, Copy } from 'lucide-react';
import { FacebookPage } from '../../types';

interface SettingsViewProps {
    activePage: FacebookPage | null;
}

const SettingsView: React.FC<SettingsViewProps> = ({ activePage }) => {
  const [activeSection, setActiveSection] = useState('integration');
  
  // Truncate function for display
  const truncate = (str: string, n: number) => {
      return (str.length > n) ? str.slice(0, n-1) + '...' : str;
  };

  return (
    <div className="flex h-full bg-white">
      {/* Settings Sidebar */}
      <div className="w-64 border-r bg-gray-50 p-4">
        <h2 className="font-bold text-gray-800 mb-6 px-2">Settings</h2>
        <div className="space-y-1">
            <button 
                onClick={() => setActiveSection('general')}
                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium flex items-center gap-3 ${activeSection === 'general' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:bg-gray-200/50'}`}
            >
                <Settings size={18} /> General
            </button>
            <button 
                onClick={() => setActiveSection('channels')}
                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium flex items-center gap-3 ${activeSection === 'channels' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:bg-gray-200/50'}`}
            >
                <Facebook size={18} /> Channels
            </button>
            <button 
                onClick={() => setActiveSection('integration')}
                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium flex items-center gap-3 ${activeSection === 'integration' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:bg-gray-200/50'}`}
            >
                <Code2 size={18} /> Backend & API
            </button>
             <button 
                onClick={() => setActiveSection('guide')}
                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium flex items-center gap-3 ${activeSection === 'guide' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:bg-gray-200/50'}`}
            >
                <BookOpen size={18} /> Setup Guide
            </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8">
        {activeSection === 'general' && (
            <div>
                <h3 className="text-xl font-bold mb-6">General Settings</h3>
                
                <div className="space-y-6 max-w-2xl">
                    <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                        <h4 className="font-bold text-gray-900 border-b pb-2 mb-4">Bot Profile</h4>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Bot Name</label>
                            <input type="text" defaultValue={activePage ? `${activePage.name} Bot` : "My Messenger Bot"} className="w-full border rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
                            <select className="w-full border rounded-md p-2 bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                                <option>UTC (Coordinated Universal Time)</option>
                                <option>EST (Eastern Standard Time)</option>
                            </select>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                        <h4 className="font-bold text-gray-900 border-b pb-2 mb-4">Facebook API Configuration</h4>
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Page ID</label>
                                <input type="text" value={activePage?.id || ''} readOnly className="w-full border rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono bg-gray-50" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">App Secret</label>
                                <input type="password" value="******************" className="w-full border rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Page Access Token</label>
                            <div className="flex gap-2">
                                <input type="text" value={activePage?.access_token || 'EAA...'} readOnly className="flex-1 border rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono bg-gray-50 text-gray-500" />
                                <button className="p-2 border rounded-md hover:bg-gray-50" title="Copy"><Copy size={16} /></button>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1">This token was automatically retrieved from your login session.</p>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Verify Token</label>
                            <input type="text" defaultValue="my_secure_token" className="w-full border rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" />
                        </div>
                         <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Webhook URL</label>
                            <div className="flex gap-2">
                                <input type="text" readOnly value="https://your-domain.com/webhook.php" className="flex-1 bg-gray-50 border rounded-md p-2 text-sm font-mono text-gray-600" />
                                <button className="px-3 py-2 bg-gray-100 border rounded-md text-xs font-bold text-gray-600 hover:bg-gray-200">Copy</button>
                            </div>
                        </div>
                    </div>

                    <button className="bg-blue-600 text-white px-6 py-2 rounded-md text-sm font-bold shadow-sm hover:bg-blue-700 transition-colors">
                        Save Changes
                    </button>
                </div>
            </div>
        )}

        {activeSection === 'channels' && (
             <div>
                <h3 className="text-xl font-bold mb-4">Channels</h3>
                <div className="border rounded-xl p-6 flex items-center justify-between bg-white shadow-sm max-w-3xl">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#1877F2] rounded-full flex items-center justify-center text-white overflow-hidden">
                           {activePage?.picture ? (
                               <img src={activePage.picture} alt="" className="w-full h-full object-cover" />
                           ) : (
                               <Facebook size={24} />
                           )}
                        </div>
                        <div>
                            <div className="font-bold text-gray-900 text-lg">Facebook Messenger</div>
                            {activePage ? (
                                <div className="text-sm text-green-600 flex items-center gap-1.5 mt-1 font-medium">
                                    <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span> Connected as "{activePage.name}"
                                </div>
                            ) : (
                                <div className="text-sm text-red-500 flex items-center gap-1.5 mt-1 font-medium">
                                    <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> No Page Selected
                                </div>
                            )}
                        </div>
                    </div>
                    <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors">
                        Refresh Permissions
                    </button>
                </div>
            </div>
        )}

        {activeSection === 'integration' && (
            <div className="animate-fade-in">
                <BackendGenerator />
            </div>
        )}

         {activeSection === 'guide' && (
            <div className="animate-fade-in">
                <SetupGuide />
            </div>
        )}
      </div>
    </div>
  );
};

export default SettingsView;
