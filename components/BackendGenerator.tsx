import React, { useState } from 'react';
import { Copy, Check, Server, Database } from 'lucide-react';
import { BotConfig } from '../types';

const BackendGenerator: React.FC = () => {
  const [config, setConfig] = useState<BotConfig>({
    pageAccessToken: '',
    verifyToken: 'my_secure_token',
    appSecret: '',
    port: '80'
  });

  const [copied, setCopied] = useState(false);

  const generatePHPCode = () => {
    return `<?php
/**
 * CUSTOM_FB_CHATBOT ENGINE (NoSQL Version)
 * 
 * Features: Webhooks, Graph API v19.0, JSON File Storage (NoSQL), Automation Engine.
 */

// --- 1. CONFIGURATION ---
$VERIFY_TOKEN = '${config.verifyToken || 'my_secure_token'}';
$PAGE_ACCESS_TOKEN = '${config.pageAccessToken || 'YOUR_PAGE_ACCESS_TOKEN'}';
$APP_SECRET = '${config.appSecret || 'YOUR_APP_SECRET'}';
$DB_FILE = 'database.json';

// --- 2. NOSQL DATABASE HANDLER (JSON) ---
function getDatabase() {
    global $DB_FILE;
    if (!file_exists($DB_FILE)) {
        return ['subscribers' => [], 'analytics' => []];
    }
    return json_decode(file_get_contents($DB_FILE), true) ?? ['subscribers' => [], 'analytics' => []];
}

function saveDatabase($data) {
    global $DB_FILE;
    file_put_contents($DB_FILE, json_encode($data, JSON_PRETTY_PRINT));
}

// --- 3. WEBHOOK VERIFICATION ---
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $hubMode = $_GET['hub_mode'] ?? '';
    $hubVerifyToken = $_GET['hub_verify_token'] ?? '';
    $hubChallenge = $_GET['hub_challenge'] ?? '';

    if ($hubMode === 'subscribe' && $hubVerifyToken === $VERIFY_TOKEN && !empty($hubChallenge)) {
        echo $hubChallenge;
        http_response_code(200);
        exit;
    }
    http_response_code(403); exit('Verification failed');
}

// --- 4. INCOMING EVENT HANDLER ---
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    $signature = $_SERVER['HTTP_X_HUB_SIGNATURE_256'] ?? '';
    
    if (!verifySignature($input, $signature, $APP_SECRET)) {
        http_response_code(403); exit("Invalid Signature");
    }

    $data = json_decode($input, true);
    $db = getDatabase();

    if (isset($data['object']) && $data['object'] === 'page') {
        foreach ($data['entry'] as $entry) {
            foreach ($entry['messaging'] as $event) {
                $senderId = $event['sender']['id'];
                
                // NoSQL: Update Subscriber
                if (!isset($db['subscribers'][$senderId])) {
                    $db['subscribers'][$senderId] = [
                        'psid' => $senderId,
                        'first_name' => 'Guest',
                        'status' => 'active',
                        'live_chat_active' => false,
                        'joined_at' => date('c')
                    ];
                }
                
                $subscriber = &$db['subscribers'][$senderId];
                
                // Live Chat Check
                if ($subscriber['live_chat_active']) {
                    saveDatabase($db); // Save state before exit
                    continue; 
                }

                if (isset($event['message']['text'])) {
                    processAutomation($senderId, $event['message']['text'], $subscriber);
                } elseif (isset($event['postback'])) {
                    processAutomation($senderId, $event['postback']['payload'], $subscriber);
                }
            }
        }
        saveDatabase($db); // Persist changes
        echo 'EVENT_RECEIVED';
    } else {
        http_response_code(404);
    }
}

// --- 5. AUTOMATION LOGIC ---
function processAutomation($senderId, $input, &$subscriber) {
    global $db;
    $flow = json_decode(file_get_contents('flow.json'), true);
    
    // Simple Keyword Match
    foreach ($flow['nodes'] as $node) {
        if ($node['type'] === 'trigger' && stripos($input, $node['data']['content']) !== false) {
             traverseFlow($senderId, $node['id'], $flow, $subscriber);
             return;
        }
    }
    
    sendMessage($senderId, "I didn't understand that.");
}

function traverseFlow($senderId, $nodeId, $flow, &$subscriber) {
    $node = findNode($nodeId, $flow['nodes']);
    if (!$node) return;

    // Execute Node
    if ($node['type'] === 'message') {
        sendMessage($senderId, $node['data']['content']);
    } elseif ($node['type'] === 'action') {
        if ($node['data']['actionType'] === 'add_tag') {
             $subscriber['tags'][] = $node['data']['actionPayload'];
        }
    }

    // Find Next
    foreach ($flow['edges'] as $edge) {
        if ($edge['source'] === $nodeId) {
            traverseFlow($senderId, $edge['target'], $flow, $subscriber);
            break; 
        }
    }
}

// --- UTILITIES ---
function sendMessage($recipientId, $text) {
    global $PAGE_ACCESS_TOKEN;
    $payload = ['recipient' => ['id' => $recipientId], 'message' => ['text' => $text]];
    $ch = curl_init("https://graph.facebook.com/v19.0/me/messages?access_token=$PAGE_ACCESS_TOKEN");
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_exec($ch);
    curl_close($ch);
}

function verifySignature($payload, $signature, $secret) {
    $expected = 'sha256=' . hash_hmac('sha256', $payload, $secret);
    return hash_equals($expected, $signature);
}

function findNode($id, $nodes) {
    foreach ($nodes as $node) if ($node['id'] === $id) return $node;
    return null;
}
?>`;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatePHPCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-100 shadow-sm">
        <h3 className="text-lg font-bold text-indigo-900 mb-2 flex items-center gap-2">
          <Server size={20} />
          NoSQL System Implementation
        </h3>
        <p className="text-indigo-700 text-sm mb-4 max-w-3xl">
          This generated code provides a <b>NoSQL (JSON-based)</b> implementation. It requires no database server setup (like MySQL). 
          All subscriber data is stored in a `database.json` file on your server.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
              Verify Token
            </label>
            <input
              type="text"
              value={config.verifyToken}
              onChange={(e) => setConfig({ ...config, verifyToken: e.target.value })}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
              Page Access Token
            </label>
            <input
              type="text"
              value={config.pageAccessToken}
              onChange={(e) => setConfig({ ...config, pageAccessToken: e.target.value })}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
              App Secret
            </label>
            <input
              type="text"
              value={config.appSecret}
              onChange={(e) => setConfig({ ...config, appSecret: e.target.value })}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm bg-white"
            />
          </div>
        </div>
      </div>

      <div className="relative border rounded-xl overflow-hidden shadow-lg bg-[#1e1e1e]">
        <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] border-b border-gray-700">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="ml-2 text-xs text-gray-400 font-mono">webhook.php</span>
          </div>
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs rounded transition-colors"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
        </div>
        <pre className="p-4 overflow-x-auto text-sm font-mono text-gray-300 leading-relaxed h-[500px]">
          <code>{generatePHPCode()}</code>
        </pre>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border shadow-sm">
            <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Database size={18} />
                NoSQL Storage
            </h4>
            <div className="space-y-3 text-sm text-gray-600">
                <p>This implementation uses a file-based JSON store.</p>
                <div className="bg-gray-50 p-3 rounded border font-mono text-xs text-gray-700">
                    database.json
                </div>
                <ul className="list-disc pl-4 space-y-1 mt-2">
                    <li><b>Pros:</b> Zero setup, portable, easy to debug.</li>
                    <li><b>Cons:</b> Not suitable for millions of users (use MongoDB for scale).</li>
                </ul>
            </div>
        </div>
      </div>
    </div>
  );
};

export default BackendGenerator;