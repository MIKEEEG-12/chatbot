import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, Inbox, Check, User, MoreHorizontal, Send, 
  Paperclip, Zap, PauseCircle, PlayCircle, Tag, Clock, 
  ChevronDown, MessageSquare, Filter, Shield, Plus
} from 'lucide-react';
import { Conversation, Message, Agent, CannedResponse } from '../../types';

// --- MOCK DATA ---
const MOCK_AGENTS: Agent[] = [
    { id: 'a1', name: 'Me (Admin)', avatar: 'https://ui-avatars.com/api/?name=Admin&background=0D8ABC&color=fff' },
];

const CANNED_RESPONSES: CannedResponse[] = [
    { id: '1', trigger: '/welcome', text: 'Hi there! How can I help you today?' },
    { id: '2', trigger: '/price', text: 'Our pricing starts at $29/mo. Would you like to see the full feature list?' },
];

const LiveChatView: React.FC = () => {
  // Data cleared - starts empty
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'open' | 'closed'>('open');
  const [inputText, setInputText] = useState('');
  const [showCanned, setShowCanned] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeChat = conversations.find(c => c.id === activeChatId);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  // --- ACTIONS ---

  const handleSendMessage = () => {
    if (!inputText.trim() || !activeChat || !activeChatId) return;
    
    const newMessage: Message = {
        id: Date.now().toString(),
        role: 'agent',
        content: inputText,
        timestamp: new Date()
    };

    setConversations(conversations.map(c => 
        c.id === activeChatId 
        ? { ...c, messages: [...c.messages, newMessage], lastMessageTime: new Date() } 
        : c
    ));
    setInputText('');
    setShowCanned(false);
  };

  const toggleBotPause = () => {
      setConversations(conversations.map(c => 
          c.id === activeChatId ? { ...c, botPaused: !c.botPaused } : c
      ));
  };

  const handleAssignAgent = (agentId: string | null) => {
      setConversations(conversations.map(c => 
          c.id === activeChatId ? { ...c, assigneeId: agentId } : c
      ));
  };

  const handleStatusChange = (status: 'open' | 'closed') => {
      setConversations(conversations.map(c => 
          c.id === activeChatId ? { ...c, status } : c
      ));
  };

  const insertCanned = (text: string) => {
      setInputText(text);
      setShowCanned(false);
  };

  const filteredConversations = conversations.filter(c => c.status === activeTab);

  return (
    <div className="flex h-full bg-white font-sans overflow-hidden">
      
      {/* 1. LEFT SIDEBAR: CONVERSATION LIST */}
      <div className="w-80 border-r flex flex-col bg-white">
        {/* Header / Tabs */}
        <div className="flex border-b">
            <button 
                onClick={() => setActiveTab('open')}
                className={`flex-1 py-4 text-sm font-bold text-center border-b-2 transition-colors ${activeTab === 'open' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
                Open ({conversations.filter(c => c.status === 'open').length})
            </button>
            <button 
                onClick={() => setActiveTab('closed')}
                className={`flex-1 py-4 text-sm font-bold text-center border-b-2 transition-colors ${activeTab === 'closed' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
                Done ({conversations.filter(c => c.status === 'closed').length})
            </button>
        </div>

        {/* Search & Filter */}
        <div className="p-4 border-b space-y-3">
            <div className="relative">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                <input 
                type="text" 
                placeholder="Search messages..." 
                className="w-full pl-9 pr-3 py-2 bg-gray-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white border border-transparent focus:border-blue-200 transition-all"
                />
            </div>
            <div className="flex justify-between items-center text-xs text-gray-500">
                <div className="flex items-center gap-1 cursor-pointer hover:text-gray-800">
                    <Filter size={12} /> Oldest first
                </div>
                <div className="flex items-center gap-1 cursor-pointer hover:text-gray-800">
                    Unassigned only
                </div>
            </div>
        </div>
        
        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-8 opacity-50">
                   <Inbox size={40} className="mb-2 text-gray-400" />
                   <div className="text-sm font-medium text-gray-600">No conversations</div>
                   <div className="text-xs text-gray-400">Incoming messages will appear here.</div>
              </div>
          ) : (
            filteredConversations.map(conv => {
                const isSelected = conv.id === activeChatId;
                const lastMsg = conv.messages[conv.messages.length - 1];
                const assignee = MOCK_AGENTS.find(a => a.id === conv.assigneeId);

                return (
                    <div 
                        key={conv.id} 
                        onClick={() => setActiveChatId(conv.id)}
                        className={`p-4 border-b cursor-pointer flex gap-3 transition-colors group relative ${isSelected ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}
                    >
                        {isSelected && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600"></div>}
                        
                        <div className="relative">
                            <img src={conv.contact.avatar} alt="" className="w-10 h-10 rounded-full bg-gray-200 object-cover" />
                            {assignee && (
                                <img src={assignee.avatar} className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white" title={`Assigned to ${assignee.name}`} />
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline mb-1">
                                <span className={`text-sm truncate ${conv.unreadCount > 0 ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                                    {conv.contact.name}
                                </span>
                                <span className="text-[10px] text-gray-400">
                                    {conv.lastMessageTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                            </div>
                            <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>
                                {lastMsg ? (lastMsg.role === 'agent' ? `You: ${lastMsg.content}` : lastMsg.content) : 'No messages'}
                            </p>
                        </div>
                    </div>
                );
            })
          )}
        </div>
      </div>

      {/* 2. MIDDLE: ACTIVE CHAT CONSOLE */}
      {activeChat ? (
      <div className="flex-1 flex flex-col min-w-0 bg-[#F5F7F9]">
        {/* Header */}
        <div className="h-16 border-b flex items-center justify-between px-6 bg-white shadow-sm z-10">
          <div className="flex items-center gap-3">
             <div className="relative">
                 <img src={activeChat.contact.avatar} className="w-10 h-10 rounded-full" />
                 <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
             </div>
             <div>
                 <div className="font-bold text-gray-900 flex items-center gap-2">
                     {activeChat.contact.name}
                     {activeChat.botPaused && (
                         <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                             <PauseCircle size={10} /> Bot Paused
                         </span>
                     )}
                 </div>
                 <div className="text-xs text-gray-500 flex items-center gap-1">
                     Messenger <span className="text-gray-300">•</span> {activeChat.contact.lastActive} ago
                 </div>
             </div>
          </div>

          <div className="flex items-center gap-3">
             {/* Assignee Dropdown */}
             <div className="relative group">
                 <button className="flex items-center gap-2 px-3 py-1.5 border rounded-full text-xs font-bold text-gray-600 hover:bg-gray-50 bg-white">
                     {activeChat.assigneeId ? (
                         <>
                            <img src={MOCK_AGENTS.find(a => a.id === activeChat.assigneeId)?.avatar} className="w-4 h-4 rounded-full" />
                            {MOCK_AGENTS.find(a => a.id === activeChat.assigneeId)?.name}
                         </>
                     ) : (
                         <>
                            <User size={14} /> Unassigned
                         </>
                     )}
                     <ChevronDown size={12} />
                 </button>
                 {/* Simple Dropdown Content */}
                 <div className="absolute right-0 top-full mt-2 w-48 bg-white border rounded-lg shadow-xl hidden group-hover:block z-20">
                     <div className="p-1">
                         <button onClick={() => handleAssignAgent(null)} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 rounded">Unassigned</button>
                         {MOCK_AGENTS.map(agent => (
                             <button key={agent.id} onClick={() => handleAssignAgent(agent.id)} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 rounded flex items-center gap-2">
                                 <img src={agent.avatar} className="w-5 h-5 rounded-full" /> {agent.name}
                             </button>
                         ))}
                     </div>
                 </div>
             </div>

             <div className="h-6 w-px bg-gray-300"></div>

             {activeChat.status === 'open' ? (
                <button 
                    onClick={() => handleStatusChange('closed')}
                    className="p-2 hover:bg-green-50 text-gray-500 hover:text-green-600 rounded-lg transition-colors" 
                    title="Mark as Done"
                >
                    <Check size={20} />
                </button>
             ) : (
                <button 
                    onClick={() => handleStatusChange('open')}
                    className="p-2 hover:bg-blue-50 text-gray-500 hover:text-blue-600 rounded-lg transition-colors" 
                    title="Re-open"
                >
                    <Inbox size={20} />
                </button>
             )}
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
             {activeChat.messages.map((msg, idx) => {
                 const isMe = msg.role === 'agent';
                 const isBot = msg.role === 'bot';
                 const showAvatar = idx === 0 || activeChat.messages[idx - 1].role !== msg.role;

                 return (
                     <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                         {/* Avatar */}
                         <div className="w-8 flex-shrink-0">
                             {showAvatar && (
                                 isMe ? (
                                     <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">You</div>
                                 ) : isBot ? (
                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600"><Zap size={14} /></div>
                                 ) : (
                                    <img src={activeChat.contact.avatar} className="w-8 h-8 rounded-full" />
                                 )
                             )}
                         </div>

                         {/* Bubble */}
                         <div className={`max-w-[70%]`}>
                             {showAvatar && (
                                 <div className={`text-xs text-gray-400 mb-1 ${isMe ? 'text-right' : 'text-left'}`}>
                                     {isBot ? 'Automated Bot' : (isMe ? 'You' : activeChat.contact.name)}
                                 </div>
                             )}
                             <div className={`px-4 py-2.5 rounded-2xl text-sm shadow-sm leading-relaxed ${
                                 isMe 
                                 ? 'bg-blue-600 text-white rounded-tr-none' 
                                 : (isBot ? 'bg-gray-100 text-gray-600 border border-gray-200' : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none')
                             }`}>
                                 {msg.content}
                             </div>
                             <div className={`text-[10px] text-gray-400 mt-1 ${isMe ? 'text-right' : 'text-left'}`}>
                                 {msg.timestamp.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                             </div>
                         </div>
                     </div>
                 );
             })}
             <div ref={messagesEndRef} />
        </div>

        {/* Action Bar / Input */}
        <div className="p-4 bg-white border-t">
            {/* Context Controls */}
            <div className="flex justify-between items-center mb-3">
                 <div className="flex items-center gap-2">
                     <button 
                        onClick={toggleBotPause}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors ${activeChat.botPaused ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                     >
                         {activeChat.botPaused ? <PlayCircle size={12} /> : <PauseCircle size={12} />}
                         {activeChat.botPaused ? 'Resume Automation' : 'Pause Automation'}
                     </button>
                 </div>
                 
                 <div className="flex items-center gap-2">
                     <button className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                         <Zap size={12} /> Send Flow
                     </button>
                 </div>
            </div>

            {/* Input Box */}
            <div className="relative">
                <textarea 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                        if(e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                        }
                    }}
                    placeholder={activeChat.botPaused ? "Bot is paused. Type a message..." : "Type a message..."}
                    className="w-full border border-gray-300 rounded-xl pl-4 pr-12 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none min-h-[50px] max-h-[120px] shadow-sm"
                    rows={1}
                />
                
                {/* Right Input Actions */}
                <div className="absolute right-3 bottom-3 flex items-center gap-2">
                    <button className="text-gray-400 hover:text-gray-600">
                        <Paperclip size={18} />
                    </button>
                    <button 
                        onClick={() => setShowCanned(!showCanned)}
                        className={`text-gray-400 hover:text-blue-600 ${showCanned ? 'text-blue-600' : ''}`}
                        title="Saved Replies"
                    >
                        <MessageSquare size={18} />
                    </button>
                </div>

                {/* Canned Responses Popover */}
                {showCanned && (
                    <div className="absolute bottom-full left-0 mb-2 w-72 bg-white border rounded-xl shadow-xl overflow-hidden animate-scale-in z-20">
                        <div className="p-2 bg-gray-50 border-b text-xs font-bold text-gray-500">SAVED REPLIES</div>
                        <div className="max-h-48 overflow-y-auto">
                            {CANNED_RESPONSES.map(c => (
                                <div 
                                    key={c.id} 
                                    onClick={() => insertCanned(c.text)}
                                    className="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-0"
                                >
                                    <div className="font-bold text-xs text-blue-600 mb-1">{c.trigger}</div>
                                    <div className="text-xs text-gray-600 line-clamp-2">{c.text}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="flex justify-between items-center mt-2">
                <span className="text-[10px] text-gray-400"><strong>Enter</strong> to send, <strong>Shift + Enter</strong> for new line</span>
                <button 
                    onClick={handleSendMessage}
                    disabled={!inputText.trim()}
                    className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
                >
                    Send <Send size={14} />
                </button>
            </div>
        </div>
      </div>
      ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#F5F7F9] text-gray-400">
              <Inbox size={48} className="mb-4 opacity-20" />
              <p>Select a conversation to start chatting</p>
          </div>
      )}

      {/* 3. RIGHT SIDEBAR: CONTACT DETAILS */}
      {activeChat && (
      <div className="w-72 bg-white border-l overflow-y-auto hidden xl:block">
          {/* Profile Header */}
          <div className="p-6 text-center border-b">
              <img src={activeChat.contact.avatar} className="w-20 h-20 rounded-full mx-auto mb-3 object-cover border-4 border-gray-50" />
              <h2 className="font-bold text-gray-900 text-lg">{activeChat.contact.name}</h2>
              <div className="text-sm text-gray-500 mb-4">{activeChat.contact.email || activeChat.contact.phone || 'No contact info'}</div>
              
              <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-gray-50 p-2 rounded-lg">
                      <div className="text-xs text-gray-400 uppercase font-bold">Status</div>
                      <div className="text-sm font-semibold text-green-600 capitalize">{activeChat.contact.status}</div>
                  </div>
                  <div className="bg-gray-50 p-2 rounded-lg">
                      <div className="text-xs text-gray-400 uppercase font-bold">Timezone</div>
                      <div className="text-sm font-semibold text-gray-700">EST</div>
                  </div>
              </div>
          </div>

          {/* Tags */}
          <div className="p-6 border-b">
              <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-gray-700 text-sm">Tags</h3>
                  <button className="text-blue-600 hover:bg-blue-50 p-1 rounded"><Plus size={14} /></button>
              </div>
              <div className="flex flex-wrap gap-2">
                  {activeChat.contact.tags.map(tag => (
                      <span key={tag} className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded border border-blue-100 flex items-center gap-1">
                          <Tag size={10} /> {tag}
                      </span>
                  ))}
                  <button className="text-xs text-gray-400 border border-dashed border-gray-300 px-2 py-1 rounded hover:border-gray-400 hover:text-gray-500">
                      + Add
                  </button>
              </div>
          </div>

          {/* Custom Fields (Mock) */}
          <div className="p-6 border-b">
              <h3 className="font-bold text-gray-700 text-sm mb-3">Custom Fields</h3>
              <div className="space-y-3">
                  <div>
                      <label className="text-xs text-gray-400 block mb-1">Last Order ID</label>
                      <input type="text" readOnly value="#12093" className="w-full text-sm border-b border-gray-200 pb-1 bg-transparent focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                      <label className="text-xs text-gray-400 block mb-1">Customer LTV</label>
                      <input type="text" readOnly value="$1,240.00" className="w-full text-sm border-b border-gray-200 pb-1 bg-transparent focus:border-blue-500 outline-none" />
                  </div>
              </div>
          </div>
          
          {/* Notes */}
          <div className="p-6">
              <h3 className="font-bold text-gray-700 text-sm mb-3">Notes</h3>
              <textarea 
                className="w-full bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-gray-700 min-h-[100px] resize-none focus:ring-2 focus:ring-yellow-400/50 outline-none"
                placeholder="Add a note about this customer..."
              ></textarea>
          </div>
      </div>
      )}
    </div>
  );
};

export default LiveChatView;