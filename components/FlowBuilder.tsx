import React, { useState, useRef, useEffect } from 'react';
import { FlowNode, FlowEdge, NodeType } from '../types';
import { 
  MessageSquare, Zap, PlayCircle, X, ArrowRight, Save, Facebook, 
  Image as ImageIcon, Clock, GitBranch, Plus, Trash2, LayoutGrid, MousePointer2, Settings,
  Eye, Check, ChevronLeft
} from 'lucide-react';
import BotSimulator from './BotSimulator';

interface FlowBuilderProps {
    initialNodes?: FlowNode[];
    initialEdges?: FlowEdge[];
    automationName?: string;
    onSave?: (nodes: FlowNode[], edges: FlowEdge[], name: string) => void;
    onBack?: () => void;
}

const FlowBuilder: React.FC<FlowBuilderProps> = ({ 
    initialNodes, 
    initialEdges, 
    automationName = "Untitled Automation",
    onSave,
    onBack
}) => {
  const [nodes, setNodes] = useState<FlowNode[]>(initialNodes || [
    { id: '1', type: 'trigger', data: { label: 'Start', content: 'keyword' }, position: { x: 100, y: 300 } },
    { id: '2', type: 'message', data: { label: 'Send Message', content: 'Welcome!' }, position: { x: 450, y: 300 } }
  ]);
  const [edges, setEdges] = useState<FlowEdge[]>(initialEdges || [
    { id: 'e1-2', source: '1', target: '2' }
  ]);
  
  const [name, setName] = useState(automationName);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [liveStatus, setLiveStatus] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragItem = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
  const [showPreview, setShowPreview] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Connection Mode
  const [linkingSource, setLinkingSource] = useState<string | null>(null);

  useEffect(() => {
      // Auto-save debounced or on unmount could be implemented here
  }, [nodes, edges]);

  const handleSave = () => {
      setLiveStatus(true);
      setTimeout(() => setLiveStatus(false), 2000);
      if(onSave) onSave(nodes, edges, name);
  };

  const addNode = (type: NodeType) => {
    const id = Date.now().toString();
    let label = 'Node';
    let data: any = {};

    switch(type) {
        case 'trigger': label = 'Start Automation'; data = { content: 'start' }; break;
        case 'message': label = 'Send Message'; data = { content: 'Hello' }; break;
        case 'image': label = 'Image'; data = { imageUrl: 'https://via.placeholder.com/150' }; break;
        case 'wait': label = 'Smart Delay'; data = { duration: 3 }; break;
        case 'condition': label = 'Condition'; data = { condition: 'contains_hello' }; break;
        case 'action': label = 'Action'; data = { actionType: 'add_tag', actionPayload: 'new_lead' }; break;
    }

    const newNode: FlowNode = {
      id,
      type,
      data: { label, ...data },
      position: { x: menuPos.x || 100, y: menuPos.y || 100 }
    };
    setNodes([...nodes, newNode]);
    setSelectedNodeId(id);
    setMenuOpen(false);
  };

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    if (linkingSource) {
        if (linkingSource !== id) {
            // Check if edge already exists
            const exists = edges.some(e => e.source === linkingSource && e.target === id);
            if (!exists) {
                setEdges([...edges, { id: `${linkingSource}-${id}`, source: linkingSource, target: id }]);
            }
            setLinkingSource(null);
        }
        return;
    }

    e.stopPropagation();
    const node = nodes.find(n => n.id === id);
    if (!node) return;
    
    setSelectedNodeId(id);
    setIsDragging(true);
    dragItem.current = {
      id,
      offsetX: e.clientX - node.position.x,
      offsetY: e.clientY - node.position.y
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !dragItem.current) return;
    
    const { id, offsetX, offsetY } = dragItem.current;
    setNodes(nodes.map(n => {
      if (n.id === id) {
        return {
          ...n,
          position: {
            x: e.clientX - offsetX,
            y: e.clientY - offsetY
          }
        };
      }
      return n;
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    dragItem.current = null;
  };

  const updateNodeData = (key: string, value: any) => {
    if (!selectedNodeId) return;
    setNodes(nodes.map(n => 
      n.id === selectedNodeId ? { ...n, data: { ...n.data, [key]: value } } : n
    ));
  };

  const deleteSelected = () => {
    if (!selectedNodeId) return;
    setNodes(nodes.filter(n => n.id !== selectedNodeId));
    setEdges(edges.filter(e => e.source !== selectedNodeId && e.target !== selectedNodeId));
    setSelectedNodeId(null);
  };

  const getNodeIcon = (type: NodeType) => {
      switch(type) {
          case 'trigger': return <Zap size={18} className="text-gray-500" />;
          case 'message': return <MessageSquare size={18} className="text-white" />;
          case 'image': return <ImageIcon size={18} className="text-pink-500" />;
          case 'wait': return <Clock size={18} className="text-purple-500" />;
          case 'condition': return <GitBranch size={18} className="text-orange-500" />;
          case 'action': return <PlayCircle size={18} className="text-yellow-500" />;
      }
  };

  return (
    <div className="flex flex-col h-full bg-[#F0F2F5] font-sans">
      {/* Top Header */}
      <div className="h-14 bg-white border-b flex items-center px-4 justify-between flex-shrink-0 z-40">
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="text-gray-500 hover:text-gray-700">
                    <ChevronLeft size={20} />
                </button>
                <div className="flex items-center gap-2">
                    <span className="text-gray-400 text-sm">Automations</span>
                    <span className="text-gray-300">/</span>
                    <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="font-bold text-gray-900 text-sm border-transparent hover:border-gray-300 border rounded px-1 -ml-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    />
                </div>
            </div>
            <div className="flex items-center gap-3">
                <div className="text-xs text-green-600 flex items-center gap-1 bg-green-50 px-2 py-1 rounded font-medium border border-green-100">
                    <Check size={12} /> {liveStatus ? "Published!" : "Saved"}
                </div>
                <button 
                    onClick={() => setShowPreview(true)}
                    className="text-sm font-medium text-gray-600 px-3 py-1.5 hover:bg-gray-100 rounded border border-gray-200 bg-white transition-colors"
                >
                    Preview
                </button>
                <button 
                    onClick={handleSave}
                    className={`px-4 py-1.5 rounded-md text-sm font-bold shadow-sm transition-all ${liveStatus ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
                >
                    {liveStatus ? "Live" : "Set Live"}
                </button>
            </div>
        </div>

      <div className="flex-1 relative overflow-hidden" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} ref={canvasRef}>
        
        {/* Preview Modal */}
        {showPreview && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[80vh]">
                    <div className="p-3 border-b flex justify-between items-center bg-gray-50">
                        <h3 className="font-bold text-gray-800">Bot Simulator</h3>
                        <button onClick={() => setShowPreview(false)}><X size={20} className="text-gray-500" /></button>
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <BotSimulator />
                    </div>
                </div>
            </div>
        )}

        {/* Floating Add Button */}
        <div className="absolute right-8 bottom-8 z-30 flex flex-col gap-4">
            <button 
                className="w-14 h-14 bg-[#0084FF] hover:bg-blue-600 text-white rounded-full shadow-xl flex items-center justify-center transition-transform hover:scale-110"
                onClick={(e) => {
                    setMenuPos({ x: window.innerWidth / 2 - 300, y: window.innerHeight / 2 - 200 });
                    setMenuOpen(!menuOpen);
                }}
            >
                <Plus size={32} />
            </button>
        </div>

        {/* Context Menu */}
        {menuOpen && (
            <div className="absolute z-50 bg-white rounded-xl shadow-2xl border border-gray-100 w-64 overflow-hidden animate-scale-in" style={{ left: 100, top: 100 }}>
                <div className="p-3 bg-gray-50 border-b text-xs font-bold text-gray-400 uppercase tracking-wider flex justify-between items-center">
                    <span>Add New Step</span>
                    <X size={14} className="cursor-pointer" onClick={() => setMenuOpen(false)} />
                </div>
                <div className="p-2 space-y-1">
                    {[
                        { type: 'message', label: 'Messenger', icon: <MessageSquare size={16} className="text-blue-500" /> },
                        { type: 'trigger', label: 'Start Automation', icon: <Zap size={16} className="text-gray-500" /> },
                        { type: 'action', label: 'Actions', icon: <PlayCircle size={16} className="text-yellow-500" /> },
                        { type: 'condition', label: 'Condition', icon: <GitBranch size={16} className="text-orange-500" />, pro: true },
                        { type: 'wait', label: 'Smart Delay', icon: <Clock size={16} className="text-purple-500" />, pro: true },
                    ].map((item: any) => (
                        <button 
                            key={item.label}
                            onClick={() => addNode(item.type)}
                            className="w-full flex items-center justify-between px-3 py-2 hover:bg-blue-50 rounded-lg text-sm text-gray-700 font-medium transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                {item.icon}
                                {item.label}
                            </div>
                            {item.pro && <span className="bg-blue-100 text-blue-600 text-[10px] font-bold px-1.5 py-0.5 rounded">PRO</span>}
                        </button>
                    ))}
                </div>
            </div>
        )}

        {/* Canvas Background */}
        <div className="absolute inset-0 opacity-40 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(#94A3B8 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
        </div>

        {/* Edges */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#94A3B8" />
                </marker>
            </defs>
            {edges.map(edge => {
                const source = nodes.find(n => n.id === edge.source);
                const target = nodes.find(n => n.id === edge.target);
                if (!source || !target) return null;
                
                const x1 = source.position.x + 280; 
                const y1 = source.position.y + 60;  
                const x2 = target.position.x;       
                const y2 = target.position.y + 60;

                return (
                    <g key={edge.id}>
                        <path
                            d={`M ${x1} ${y1} C ${x1 + 80} ${y1}, ${x2 - 80} ${y2}, ${x2} ${y2}`}
                            stroke="#94A3B8"
                            strokeWidth="2"
                            fill="none"
                            markerEnd="url(#arrowhead)"
                        />
                    </g>
                );
            })}
            {linkingSource && (
                <path d="" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5,5" /> 
            )}
        </svg>

        {/* Nodes */}
        {nodes.map(node => {
            const isSelected = selectedNodeId === node.id;
            const isHovered = hoveredNodeId === node.id;
            const isBeingDragged = isDragging && selectedNodeId === node.id;
            
            return (
              <div
                key={node.id}
                onMouseDown={(e) => handleMouseDown(e, node.id)}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                style={{ 
                    left: node.position.x, 
                    top: node.position.y,
                    // IMPORTANT: Disable transition during drag to make it "soft" and responsive, enable when released for smooth snapping
                    transition: isBeingDragged ? 'none' : 'box-shadow 0.2s ease'
                }}
                className={`absolute w-72 z-10 rounded-2xl bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] group ${isSelected ? 'ring-2 ring-blue-500 shadow-xl' : 'hover:shadow-md'}`}
              >
                {/* ManyChat Style Card Layout */}
                <div className="flex h-full min-h-[100px]">
                    {/* Left Stripe/Icon */}
                    <div className="w-14 flex flex-col items-center pt-6 border-r border-gray-100 rounded-l-2xl bg-white">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border border-gray-100 ${node.type === 'message' ? 'bg-[#0084FF]' : 'bg-gray-50'}`}>
                            {getNodeIcon(node.type)}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-4 flex flex-col justify-center">
                        <div className="text-[10px] uppercase text-gray-400 font-bold mb-1 tracking-wider">{node.type}</div>
                        <div className="text-sm font-bold text-gray-900 mb-2">{node.data.label}</div>
                        <div className="text-xs text-gray-600 bg-gray-50 rounded px-2 py-1.5 border border-gray-100 truncate w-full">
                            {node.type === 'message' ? (node.data.content || "Empty text") : (node.data.content || node.type)}
                        </div>
                    </div>
                </div>

                {/* Tap to Edit Badge (Yellow) */}
                {(isSelected || isHovered) && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#FEF08A] text-[#854D0E] text-[10px] font-bold px-2 py-0.5 rounded shadow-sm border border-[#FDE047] pointer-events-none animate-fade-in">
                        Tap to Edit
                    </div>
                )}

                {/* Connector Port */}
                <div 
                    className="absolute right-[-12px] top-1/2 -translate-y-1/2 w-6 h-6 bg-white border border-gray-300 rounded-full flex items-center justify-center cursor-pointer hover:border-blue-500 hover:scale-110 transition-all z-20 shadow-sm"
                    onMouseDown={(e) => { e.stopPropagation(); setLinkingSource(node.id); }}
                >
                    <div className="w-2 h-2 bg-gray-400 rounded-full pointer-events-none" />
                </div>
                 {/* Incoming Port */}
                <div className="absolute left-[-5px] top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-300 rounded-full" />
              </div>
            );
        })}
        
        {linkingSource && (
            <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-gray-900/90 text-white px-6 py-2 rounded-full shadow-lg z-50 text-sm animate-pulse flex items-center gap-3 backdrop-blur-sm">
                <MousePointer2 size={16} />
                <span>Click another node to connect</span>
                <button onClick={() => setLinkingSource(null)} className="ml-2 hover:text-red-300"><X size={14} /></button>
            </div>
        )}
      </div>

      {/* Inspector Panel (Always visible when selected, slides in) */}
      {selectedNodeId && (
        <div className="absolute right-0 top-14 bottom-0 w-80 bg-white border-l shadow-2xl z-40 flex flex-col animate-slide-in-right">
           <div className="p-4 border-b flex justify-between items-center bg-gray-50">
               <h3 className="font-bold text-gray-900">Edit {nodes.find(n => n.id === selectedNodeId)?.type}</h3>
               <button onClick={() => setSelectedNodeId(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
           </div>
           
           <div className="flex-1 overflow-y-auto p-6 space-y-6">
               <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Step Name</label>
                   <input 
                      type="text" 
                      className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" 
                      value={nodes.find(n => n.id === selectedNodeId)?.data.label}
                      onChange={(e) => setNodes(nodes.map(n => n.id === selectedNodeId ? {...n, data: {...n.data, label: e.target.value}} : n))}
                   />
               </div>

               {/* Content Editor */}
               {nodes.find(n => n.id === selectedNodeId)?.type === 'message' && (
                   <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Content Text</label>
                       <div className="border rounded-md overflow-hidden bg-white hover:border-blue-300 transition-colors">
                           <textarea 
                              className="w-full p-3 text-sm focus:outline-none h-32 resize-none"
                              placeholder="Enter your message..."
                              value={nodes.find(n => n.id === selectedNodeId)?.data.content}
                              onChange={(e) => updateNodeData('content', e.target.value)}
                           />
                           <div className="bg-gray-50 px-3 py-2 text-xs text-gray-400 flex justify-between border-t">
                               <span>Add variable...</span>
                               <span>{nodes.find(n => n.id === selectedNodeId)?.data.content?.length || 0}/2000</span>
                           </div>
                       </div>
                   </div>
               )}

               {nodes.find(n => n.id === selectedNodeId)?.type === 'trigger' && (
                   <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Keyword</label>
                       <input 
                          type="text" 
                          className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                          placeholder="e.g. start, hello"
                          value={nodes.find(n => n.id === selectedNodeId)?.data.content}
                          onChange={(e) => updateNodeData('content', e.target.value)}
                       />
                       <p className="text-xs text-gray-400 mt-1">Triggers when user sends this exact text.</p>
                   </div>
               )}

               {nodes.find(n => n.id === selectedNodeId)?.type === 'action' && (
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Action Type</label>
                        <select 
                            className="w-full border rounded-md px-3 py-2 text-sm bg-white mb-4"
                            value={nodes.find(n => n.id === selectedNodeId)?.data.actionType}
                            onChange={(e) => updateNodeData('actionType', e.target.value)}
                        >
                            <option value="add_tag">Add Tag</option>
                            <option value="remove_tag">Remove Tag</option>
                            <option value="mark_seen">Mark as Seen</option>
                            <option value="notify_admin">Notify Admin</option>
                        </select>
                         <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Tag Name / Details</label>
                         <input 
                            type="text" 
                            className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            value={nodes.find(n => n.id === selectedNodeId)?.data.actionPayload}
                            onChange={(e) => updateNodeData('actionPayload', e.target.value)}
                         />
                    </div>
               )}

               <div className="pt-6 border-t mt-auto">
                   <button onClick={deleteSelected} className="w-full py-2 bg-red-50 text-red-600 rounded-md text-sm font-medium flex items-center justify-center gap-2 hover:bg-red-100 transition-colors">
                       <Trash2 size={16} /> Delete Step
                   </button>
               </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default FlowBuilder;