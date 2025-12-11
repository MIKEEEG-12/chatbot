
export interface Message {
  id: string;
  role: 'user' | 'bot' | 'system' | 'agent';
  content: string;
  timestamp: Date;
}

export enum AppTab {
  HOME = 'home',
  CONTACTS = 'contacts',
  AUTOMATION = 'automation',
  LIVE_CHAT = 'live_chat',
  BROADCASTING = 'broadcasting',
  SETTINGS = 'settings'
}

export interface Contact {
  id: string;
  name: string;
  status: 'active' | 'unsubscribed';
  tags: string[];
  lastActive: string;
  avatar: string;
  email?: string;
  phone?: string;
}

export interface SetupStep {
  id: string;
  title: string;
  description: string;
  details: string[];
}

export interface BotConfig {
  pageAccessToken: string;
  verifyToken: string;
  appSecret: string;
  port: string;
}

// Flow Builder Types
export type NodeType = 'trigger' | 'message' | 'image' | 'wait' | 'condition' | 'action';

export interface FlowNode {
  id: string;
  type: NodeType;
  data: {
    label: string;
    content?: string; // For messages
    imageUrl?: string; // For images
    duration?: number; // For wait/delay
    condition?: string; // For logic
    actionType?: string; // For actions
    actionPayload?: string; // For action details (e.g. tag name)
  };
  position: { x: number; y: number };
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
}

export interface Automation {
  id: string;
  name: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  runs: number;
  ctr: string;
  lastModified: Date;
}

// Live Chat Types
export interface Agent {
    id: string;
    name: string;
    avatar: string;
}

export interface CannedResponse {
    id: string;
    trigger: string; // e.g. "/hi"
    text: string;
}

export interface Conversation {
    id: string;
    contact: Contact;
    messages: Message[];
    status: 'open' | 'closed';
    assigneeId: string | null; // null = unassigned
    unreadCount: number;
    lastMessageTime: Date;
    botPaused: boolean; // "Pause Automation" state
}

// Auth Types
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  picture: string;
  accessToken: string;
}

export interface FacebookPage {
  id: string;
  name: string;
  access_token: string;
  category: string;
  tasks: string[];
  picture?: string;
}
