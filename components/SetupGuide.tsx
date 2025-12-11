import React, { useState } from 'react';
import { SetupStep } from '../types';
import { CheckCircle2, ChevronRight, ExternalLink, PlayCircle } from 'lucide-react';

const steps: SetupStep[] = [
  {
    id: '1',
    title: 'Facebook App & API',
    description: 'Create and configure your Facebook App.',
    details: [
      'Create a Facebook App in the Developer Portal.',
      'Add "Messenger" product to your app.',
      'Generate a Page Access Token for the Facebook Page you want to connect.',
      'Ensure you have the "pages_messaging" permission approved.'
    ]
  },
  {
    id: '2',
    title: 'Webhook Setup',
    description: 'Connect your backend to Facebook.',
    details: [
      'Deploy the backend script (see Backend & API tab) to an HTTPS server.',
      'Configure the Webhook in your Facebook App settings.',
      'Set the Callback URL to your script location.',
      'Verify with your chosen Verify Token.',
      'Subscribe to "messages" and "messaging_postbacks".'
    ]
  },
  {
    id: '3',
    title: 'Automated Flows',
    description: 'Design your conversational logic.',
    details: [
      'Use the Automation tab to build visual flows.',
      'Define "Triggers" (keywords) to start flows.',
      'Create decision trees for FAQs, Sales, and Support.',
      'Export the flow.json and upload it to your server.'
    ]
  },
  {
    id: '4',
    title: 'Live Chat Handoff',
    description: ' seamless transition to humans.',
    details: [
      'The system automatically pauses automation when a human agent is needed.',
      'Use the "Route to Agent" action node in your flows.',
      'Agents can view and reply to paused conversations in the Live Chat tab.'
    ]
  },
  {
    id: '5',
    title: 'NoSQL Data Storage',
    description: 'Zero-config JSON storage.',
    details: [
      'The backend uses a `database.json` file automatically.',
      'No MySQL or Database server setup is required.',
      'Ensure your PHP script has write permissions to the folder.'
    ]
  },
  {
    id: '6',
    title: 'Multi-Platform',
    description: 'Expand beyond Messenger.',
    details: [
      'Connect Instagram Business accounts via the same API.',
      'Manage both Messenger and Instagram DMs in the same Inbox.',
      '(Future) SMS and Email integration via external APIs.'
    ]
  },
  {
    id: '7',
    title: 'E-commerce',
    description: 'Sell directly in chat.',
    details: [
      'Integrate with Shopify/WooCommerce APIs.',
      'Trigger "Order Status" flows.',
      'Send abandoned cart reminders automatically.'
    ]
  },
   {
    id: '8',
    title: 'Broadcasting',
    description: 'Send mass updates.',
    details: [
      'Filter users by Tags in the CRM.',
      'Send non-promotional updates or sponsored messages.',
      'Adhere to the 24-hour messaging policy.'
    ]
  },
  {
    id: '9',
    title: 'Analytics',
    description: 'Track performance.',
    details: [
      'The backend logs every event to the `analytics` key in the JSON store.',
      'Monitor Open Rates and Click-Through Rates (CTR).',
      'Optimize flows based on drop-off points.'
    ]
  },
  {
    id: '10',
    title: 'Testing',
    description: 'Verify your bot.',
    details: [
      'Add "Test Users" in your Facebook App dashboard.',
      'Simulate conversations to check triggers.',
      'Verify that Live Chat Handoff pauses the bot correctly.',
      'Check logs for any API errors.'
    ]
  }
];

const SetupGuide: React.FC = () => {
  const [activeStep, setActiveStep] = useState<string | null>('1');

  return (
    <div className="max-w-4xl mx-auto py-8 font-sans">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Setup Guide</h1>
        <p className="text-gray-500">Implementation roadmap for custom_fb_chatbot.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
          {/* Progress Sidebar */}
          <div className="md:col-span-1 space-y-2 h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {steps.map((step, idx) => (
                  <button 
                    key={step.id}
                    onClick={() => setActiveStep(step.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                        activeStep === step.id 
                        ? 'border-blue-500 bg-blue-50 shadow-md ring-1 ring-blue-500' 
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                      <div className="flex items-center gap-3 mb-1">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                              activeStep === step.id ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
                          }`}>
                              {idx + 1}
                          </div>
                          <span className={`font-bold text-sm leading-tight ${activeStep === step.id ? 'text-blue-900' : 'text-gray-600'}`}>{step.title}</span>
                      </div>
                  </button>
              ))}
          </div>

          {/* Step Detail */}
          <div className="md:col-span-2">
              {activeStep && (
                  <div className="bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden h-full flex flex-col min-h-[400px]">
                      <div className="bg-gray-50 p-6 border-b border-gray-100 flex justify-between items-center">
                          <h2 className="text-xl font-bold text-gray-900">
                              Step {activeStep}: {steps.find(s => s.id === activeStep)?.title}
                          </h2>
                          {activeStep === '1' && (
                             <a 
                                href="https://developers.facebook.com/apps" 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-blue-600 text-sm font-bold flex items-center gap-1 hover:underline"
                             >
                                Facebook Developers <ExternalLink size={14} />
                             </a>
                          )}
                      </div>
                      
                      <div className="p-8 space-y-6 flex-1">
                          <div>
                              <h3 className="font-bold text-gray-800 mb-2">{steps.find(s => s.id === activeStep)?.description}</h3>
                              <div className="space-y-4 mt-6">
                                  {steps.find(s => s.id === activeStep)?.details.map((detail, i) => (
                                      <li key={i} className="flex gap-4 list-none">
                                          <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 font-bold text-xs mt-0.5">
                                              {i + 1}
                                          </div>
                                          <p className="text-gray-600 text-sm leading-relaxed pt-0.5">{detail}</p>
                                      </li>
                                  ))}
                              </div>
                          </div>
                      </div>
                      
                      <div className="p-4 bg-gray-50 border-t flex justify-end">
                          <button 
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold text-sm transition-colors shadow-sm"
                            onClick={() => {
                                const next = parseInt(activeStep) + 1;
                                if (next <= steps.length) setActiveStep(next.toString());
                            }}
                          >
                              {parseInt(activeStep) < steps.length ? 'Next Step' : 'Finish'}
                          </button>
                      </div>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};

export default SetupGuide;