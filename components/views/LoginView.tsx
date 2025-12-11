import React, { useState, useEffect } from 'react';
import { Facebook, CheckCircle2, ShieldCheck, Loader2, ArrowRight, Layout, AlertCircle, AlertTriangle } from 'lucide-react';
import { UserProfile, FacebookPage } from '../../types';

interface LoginViewProps {
  onLoginSuccess: (user: UserProfile, pages: FacebookPage[]) => void;
}

// Add types for Window object to support Facebook SDK
declare global {
    interface Window {
        FB: any;
        fbAsyncInit: () => void;
    }
}

// Mock Data for Fallback Simulation
const MOCK_FETCHED_PAGES: FacebookPage[] = [
    { 
        id: '101', 
        name: 'Tech Gadgets Store', 
        category: 'E-commerce', 
        access_token: 'EAA_MOCK_TOKEN_1', 
        tasks: ['MODERATE', 'CREATE_CONTENT', 'MANAGE'],
        picture: 'https://ui-avatars.com/api/?name=Tech+Gadgets&background=0D8ABC&color=fff'
    },
    { 
        id: '102', 
        name: 'My Personal Blog', 
        category: 'Personal Blog', 
        access_token: 'EAA_MOCK_TOKEN_2', 
        tasks: ['MODERATE', 'CREATE_CONTENT'],
        picture: 'https://ui-avatars.com/api/?name=My+Blog&background=FF5722&color=fff'
    },
    { 
        id: '103', 
        name: 'Community Group', 
        category: 'Community', 
        access_token: 'EAA_MOCK_TOKEN_3', 
        tasks: ['MODERATE'],
        picture: 'https://ui-avatars.com/api/?name=Community&background=4CAF50&color=fff'
    }
];

const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [step, setStep] = useState<'init' | 'fetching' | 'selecting'>('init');
  const [selectedPageIds, setSelectedPageIds] = useState<Set<string>>(new Set()); 
  const [user, setUser] = useState<UserProfile | null>(null);
  const [fetchedPages, setFetchedPages] = useState<FacebookPage[]>([]);
  
  // SDK & Environment State
  const [isSdkReady, setIsSdkReady] = useState(false);
  const [isHttps, setIsHttps] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 1. Initialize Facebook SDK
  useEffect(() => {
    // Check Environment (HTTPS is required for FB Login unless localhost)
    const secure = window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    setIsHttps(secure);

    // Setup the async init callback
    window.fbAsyncInit = function() {
      window.FB.init({
        appId      : 'YOUR_FACEBOOK_APP_ID', // TODO: Replace with your actual App ID in production
        cookie     : true,
        xfbml      : true,
        version    : 'v19.0'
      });
      setIsSdkReady(true);
      console.log('Facebook SDK Initialized');
    };

    // Load the SDK if not already present
    if (!document.getElementById('facebook-jssdk')) {
         (function(d, s, id){
           var js, fjs = d.getElementsByTagName(s)[0];
           if (d.getElementById(id)) {return;}
           js = d.createElement(s); js.id = id;
           // @ts-ignore
           js.src = "https://connect.facebook.net/en_US/sdk.js";
           // @ts-ignore
           fjs.parentNode.insertBefore(js, fjs);
         }(document, 'script', 'facebook-jssdk'));
    } else {
        // If script exists, check if FB is already available from a previous session
        if (window.FB) {
            setIsSdkReady(true);
        }
    }
  }, []);

  // 2. Handle Login Click
  const handleFacebookLogin = () => {
    setStep('fetching');
    setError(null);

    // Condition 1: Use Real SDK if ready AND on secure context
    if (isSdkReady && isHttps) {
        try {
            window.FB.login((response: any) => {
                if (response.status === 'connected') {
                    console.log('FB Login Success:', response);
                    fetchGraphData(response.authResponse.accessToken);
                } else {
                    console.warn('User cancelled login or did not fully authorize.');
                    // If user cancelled, just go back to init
                    setStep('init');
                }
            }, { 
                scope: 'public_profile,email,pages_show_list,pages_read_engagement,pages_manage_metadata,pages_messaging' 
            });
        } catch (e) {
            console.error("FB Login Exception:", e);
            // If the SDK call fails (e.g. ad blocker, or internal error), fallback to simulation
            simulateLogin();
        }
    } else {
        // Condition 2: Fallback to simulation if SDK not ready or HTTP environment
        console.warn("Using simulation. SDK Ready:", isSdkReady, "HTTPS:", isHttps);
        simulateLogin();
    }
  };

  // 3. Simulation Logic (Fallback)
  const simulateLogin = () => {
    setTimeout(() => {
        const mockUser: UserProfile = {
            id: '1015849201923',
            name: 'Alex Developer (Simulated)',
            email: 'alex.dev@example.com',
            picture: 'https://ui-avatars.com/api/?name=Alex+Developer&background=1877F2&color=fff',
            accessToken: 'EAAG_MOCK_USER_TOKEN' 
        };
        setUser(mockUser);
        setFetchedPages(MOCK_FETCHED_PAGES);
        setStep('selecting');
        setSelectedPageIds(new Set(['101', '102']));
    }, 1500);
  };

  // 4. Real Graph API Fetching
  const fetchGraphData = (accessToken: string) => {
      // A. Fetch User Profile
      window.FB.api('/me', { fields: 'id,name,email,picture' }, (userRes: any) => {
          if (!userRes || userRes.error) {
              setError('Failed to fetch user profile.');
              setStep('init');
              return;
          }

          const newUser: UserProfile = {
              id: userRes.id,
              name: userRes.name,
              email: userRes.email,
              picture: userRes.picture?.data?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(userRes.name)}`,
              accessToken: accessToken
          };
          setUser(newUser);

          // B. Fetch Pages
          window.FB.api('/me/accounts', { fields: 'id,name,access_token,category,tasks,picture' }, (pagesRes: any) => {
              if (!pagesRes || pagesRes.error) {
                   setError('Failed to fetch pages.');
                   return;
              }

              const pages: FacebookPage[] = pagesRes.data.map((p: any) => ({
                  id: p.id,
                  name: p.name,
                  access_token: p.access_token,
                  category: p.category,
                  tasks: p.tasks,
                  picture: p.picture?.data?.url
              }));

              setFetchedPages(pages);
              // Auto-select all by default
              setSelectedPageIds(new Set(pages.map((p: FacebookPage) => p.id)));
              setStep('selecting');
          });
      });
  };

  const togglePageSelection = (pageId: string) => {
      const newSet = new Set(selectedPageIds);
      if (newSet.has(pageId)) {
          newSet.delete(pageId);
      } else {
          newSet.add(pageId);
      }
      setSelectedPageIds(newSet);
  };

  const completeSetup = () => {
      if (!user) return;
      const selectedPages = fetchedPages.filter(p => selectedPageIds.has(p.id));
      onLoginSuccess(user, selectedPages);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                M
            </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          {step === 'selecting' ? 'Connect Pages' : 'Sign in to MessengerArch'}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          {step === 'selecting' 
            ? 'Select the Facebook Pages you want to manage with the bot.' 
            : 'Manage your Facebook Page automation and live chat.'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-gray-100 transition-all">
          
          {step === 'init' || step === 'fetching' ? (
            <div>
                {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}
                
                {(!isHttps || !isSdkReady) && (
                   <div className="mb-4 p-3 bg-amber-50 text-amber-700 text-xs rounded-lg flex items-start gap-2 border border-amber-100">
                        <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                        <div>
                            {!isHttps 
                              ? "Facebook Login requires HTTPS. Simulation mode will be used." 
                              : "Connecting to Facebook SDK... (Will fallback to simulation if blocked)"
                            }
                        </div>
                    </div>
                )}

                <button
                    onClick={handleFacebookLogin}
                    disabled={step === 'fetching'}
                    className="w-full flex justify-center items-center gap-3 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-[#1877F2] hover:bg-[#166fe5] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {step === 'fetching' ? (
                        <Loader2 className="animate-spin" size={20} />
                    ) : (
                        <Facebook size={20} fill="currentColor" />
                    )}
                    {step === 'fetching' ? 'Connecting...' : 'Continue with Facebook'}
                </button>
                
                <div className="mt-4 text-center">
                    <p className="text-xs text-gray-500">
                        We use the official Facebook SDK to securely authenticate you and retrieve your Page Access Tokens.
                    </p>
                </div>

                <div className="mt-8">
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white text-gray-500">Requirements</span>
                        </div>
                    </div>
                    <div className="mt-6 space-y-4">
                        <div className="flex items-start gap-3">
                            <CheckCircle2 className="text-green-500 shrink-0 mt-0.5" size={18} />
                            <p className="text-sm text-gray-600"><strong>Admin Access:</strong> You must be an Admin or Editor of the page.</p>
                        </div>
                        <div className="flex items-start gap-3">
                            <CheckCircle2 className="text-green-500 shrink-0 mt-0.5" size={18} />
                            <p className="text-sm text-gray-600"><strong>Permissions:</strong> We request `pages_messaging` to reply to users.</p>
                        </div>
                    </div>
                </div>
            </div>
          ) : (
            <div className="animate-fade-in">
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-700">Found {fetchedPages.length} Pages</h3>
                    <button onClick={() => setSelectedPageIds(new Set(fetchedPages.map(p => p.id)))} className="text-xs text-blue-600 hover:underline">Select All</button>
                </div>
                
                <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                    {fetchedPages.length > 0 ? (
                        fetchedPages.map(page => {
                            const isSelected = selectedPageIds.has(page.id);
                            return (
                                <div 
                                    key={page.id}
                                    onClick={() => togglePageSelection(page.id)}
                                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${isSelected ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}`}>
                                        {isSelected && <CheckCircle2 size={14} className="text-white" />}
                                    </div>
                                    <img src={page.picture || ''} alt="" className="w-8 h-8 rounded-full bg-gray-200 object-cover" />
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-bold text-gray-900 truncate">{page.name}</div>
                                        <div className="text-xs text-gray-500 truncate">{page.category}</div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="text-center py-6 text-gray-500 text-sm">
                            No pages found for this account.
                        </div>
                    )}
                </div>

                <button
                    onClick={completeSetup}
                    disabled={selectedPageIds.size === 0}
                    className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Connect {selectedPageIds.size} Page{selectedPageIds.size !== 1 ? 's' : ''} <ArrowRight size={18} />
                </button>
            </div>
          )}
        </div>
        
        <div className="flex justify-center gap-6 mt-8 opacity-60">
            <div className="flex items-center gap-2 text-xs text-gray-500">
                <ShieldCheck size={14} /> Secure Connection
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
                <Layout size={14} /> Graph API v19.0
            </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;