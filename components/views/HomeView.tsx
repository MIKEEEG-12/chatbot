import React from 'react';
import { Facebook, ArrowRight } from 'lucide-react';
import { UserProfile } from '../../types';

interface HomeViewProps {
    connectedPagesCount: number;
    user: UserProfile | null;
}

const HomeView: React.FC<HomeViewProps> = ({ connectedPagesCount, user }) => {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-fade-in font-sans">
      {/* Greeting */}
      <div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Hello, {user?.name.split(' ')[0] || 'Admin'}</h1>
        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 font-medium">
            <span>{connectedPagesCount} connected channel{connectedPagesCount !== 1 ? 's' : ''}</span>
            <span className="w-1 h-1 rounded-full bg-gray-300"></span>
            <span>0 contacts</span>
            <span className="w-1 h-1 rounded-full bg-gray-300"></span>
            <a href="#" className="text-blue-600 hover:underline">See Insights</a>
        </div>
      </div>

      {/* Main Banner */}
      <div className="bg-black rounded-xl p-1 text-white flex items-center justify-between pr-6 overflow-hidden relative group cursor-pointer">
          <div className="flex items-center gap-4 p-4 z-10">
              <div className="bg-white/10 p-2 rounded-lg">
                <span className="font-bold">PRO</span>
              </div>
              <div>
                  <h3 className="font-bold text-lg">Automate your business on Facebook</h3>
                  <p className="text-sm text-gray-400">Discover new opportunities for your audience.</p>
              </div>
          </div>
          <button className="bg-[#00A651] text-white px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-1 hover:bg-[#008c44] transition-colors z-10">
              Discover <ArrowRight size={14} />
          </button>
      </div>

      {/* Start Here Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Start Here</h2>
            <button className="text-blue-600 text-sm font-medium hover:underline">Explore all Templates</button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white">
             <h3 className="font-bold text-lg text-gray-900 mb-2">Capture customer data with a lead magnet</h3>
             <p className="text-gray-500 text-sm">Use a lead magnet to capture qualified emails from your audience.</p>
             <div className="mt-8 h-24 bg-gray-50 rounded-lg border border-dashed border-gray-200 flex items-center justify-center">
                 <span className="text-xs text-gray-400">Preview</span>
             </div>
          </div>
          
          <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white border-l-4 border-l-blue-500">
             <h3 className="font-bold text-lg text-gray-900 mb-2">Use a quiz to qualify leads</h3>
             <p className="text-gray-500 text-sm">Run a quiz for your audience to segment and qualify them.</p>
             <div className="mt-8 h-24 bg-blue-50 rounded-lg flex items-center justify-center">
                 <span className="text-xs text-blue-400 font-bold">QUIZ FLOW</span>
             </div>
          </div>

          <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white">
             <h3 className="font-bold text-lg text-gray-900 mb-2">Use FB Ads leads to nurture marketing</h3>
             <p className="text-gray-500 text-sm">Automate Facebook Ad Leads and Messenger to find more contacts.</p>
             <div className="mt-8 h-24 bg-gray-50 rounded-lg border border-dashed border-gray-200 flex items-center justify-center">
                 <Facebook className="text-blue-600" />
             </div>
          </div>
        </div>
      </div>
      
      {/* Channels Section */}
      <div className="mt-12 pt-8 border-t">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Channels</h2>
          <div className="flex gap-4">
              <div className="w-64 border rounded-xl p-6 flex flex-col items-center text-center bg-white shadow-sm">
                  <Facebook size={48} className="text-[#1877F2] mb-3" />
                  <div className="font-bold text-gray-900">Facebook</div>
                  <div className="text-xs text-gray-500 mt-1">My Chatbot Page</div>
                  <div className="mt-4 pt-4 border-t w-full flex justify-between text-xs">
                      <span className="text-gray-500">Contacts</span>
                      <span className="font-bold text-gray-900">0</span>
                  </div>
              </div>
              
              <div className="w-64 border rounded-xl p-6 flex flex-col items-center justify-center text-center border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors text-gray-500 hover:text-gray-700">
                  <span className="text-2xl mb-1">+</span>
                  <span className="font-bold text-sm">Add Channel</span>
              </div>
          </div>
      </div>
    </div>
  );
};

export default HomeView;