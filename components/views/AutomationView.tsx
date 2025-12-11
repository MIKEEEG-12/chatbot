import React, { useState } from 'react';
import FlowBuilder from '../FlowBuilder';
import { Plus, Folder, MoreVertical, Search, ChevronDown, LayoutGrid, Trash2, X, Zap, Check, FileText, GitMerge } from 'lucide-react';
import { Automation, FlowNode, FlowEdge } from '../../types';

const AutomationView: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [currentAutomationId, setCurrentAutomationId] = useState<string | null>(null);
  const [activeFolder, setActiveFolder] = useState('all');

  // Initial State is now empty
  const [automations, setAutomations] = useState<Automation[]>([]);

  const handleCreateNew = () => {
      const newId = Date.now().toString();
      const newAutomation: Automation = {
          id: newId,
          name: 'Untitled Automation',
          nodes: [
            { id: '1', type: 'trigger', data: { label: 'Start', content: 'keyword' }, position: { x: 100, y: 300 } }
          ],
          edges: [],
          runs: 0,
          ctr: 'n/a',
          lastModified: new Date()
      };
      setAutomations([newAutomation, ...automations]);
      setCurrentAutomationId(newId);
      setIsEditing(true);
      setShowTemplateModal(false);
  };

  const handleEdit = (id: string) => {
      setCurrentAutomationId(id);
      setIsEditing(true);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      if (window.confirm('Are you sure you want to delete this automation?')) {
          setAutomations(automations.filter(a => a.id !== id));
      }
  };

  const handleSaveAutomation = (nodes: FlowNode[], edges: FlowEdge[], name?: string) => {
      if (!currentAutomationId) return;
      
      setAutomations(automations.map(a => {
          if (a.id === currentAutomationId) {
              return {
                  ...a,
                  nodes,
                  edges,
                  name: name || a.name,
                  lastModified: new Date()
              };
          }
          return a;
      }));
  };

  const formatTimeAgo = (date: Date) => {
      const diff = Math.floor((Date.now() - date.getTime()) / 60000);
      if (diff < 1) return '0m ago';
      return `${diff}m ago`;
  };

  const currentAutomation = automations.find(a => a.id === currentAutomationId);

  if (isEditing && currentAutomation) {
    return (
      <div className="h-full flex flex-col animate-fade-in">
        <FlowBuilder 
            initialNodes={currentAutomation.nodes}
            initialEdges={currentAutomation.edges}
            automationName={currentAutomation.name}
            onSave={(nodes, edges, name) => handleSaveAutomation(nodes, edges, name)}
            onBack={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full font-sans bg-gray-50/50 relative animate-fade-in">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r p-6 hidden lg:block">
            <div className="font-bold text-xl mb-6 text-gray-900">Automation</div>
            
            <div className="space-y-1">
                <button 
                    onClick={() => setActiveFolder('all')}
                    className={`w-full px-3 py-2 rounded-md font-medium text-sm flex items-center gap-2 transition-colors ${activeFolder === 'all' ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                    <LayoutGrid size={16} /> My Automations
                </button>
                <button 
                    onClick={() => setActiveFolder('basic')}
                    className={`w-full px-3 py-2 rounded-md font-medium text-sm flex items-center gap-2 transition-colors ${activeFolder === 'basic' ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                    <FileText size={16} /> Basic
                </button>
                <button 
                    onClick={() => setActiveFolder('sequences')}
                    className={`w-full px-3 py-2 rounded-md font-medium text-sm flex items-center gap-2 transition-colors ${activeFolder === 'sequences' ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                    <GitMerge size={16} /> Sequences
                </button>
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-8 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
                 <div className="flex items-center gap-2 text-sm text-gray-500">
                     <span>My Automations</span>
                 </div>
                 <button 
                    onClick={() => setShowTemplateModal(true)}
                    className="bg-[#0042DA] hover:bg-blue-800 text-white px-4 py-2 rounded-md font-bold text-sm flex items-center gap-2 shadow-sm transition-colors"
                 >
                    <Plus size={16} /> New Automation
                 </button>
            </div>

            {/* Filters */}
            <div className="flex gap-3 mb-8">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    <input 
                        type="text" 
                        placeholder="Search all Automations" 
                        className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-md text-sm outline-none focus:border-blue-500 bg-white shadow-sm"
                    />
                </div>
                <button className="px-4 py-2 border border-gray-200 rounded-md text-sm font-medium bg-white text-gray-600 flex items-center gap-2 shadow-sm hover:bg-gray-50">
                    Any Trigger <ChevronDown size={14} />
                </button>
                <button className="px-4 py-2 border border-gray-200 rounded-md text-sm font-medium bg-white text-gray-600 flex items-center gap-2 shadow-sm hover:bg-gray-50">
                    Any Trigger states <ChevronDown size={14} />
                </button>
            </div>

            <div className="flex items-center justify-between mb-4">
                 <button className="text-blue-600 text-sm font-bold border border-blue-200 bg-blue-50 px-4 py-2 rounded-md flex items-center gap-2 hover:bg-blue-100 transition-colors">
                     <Plus size={16} /> New Folder
                 </button>
                 <button className="text-red-400 hover:text-red-500 text-sm font-medium flex items-center gap-1 transition-colors">
                     <Trash2 size={16} /> Trash
                 </button>
            </div>

            {/* Table Header */}
            <div className="flex items-center text-[11px] font-bold text-gray-400 uppercase tracking-wider px-4 mb-2">
                 <div className="w-8"><input type="checkbox" className="rounded border-gray-300" /></div>
                 <div className="flex-1">Name</div>
                 <div className="w-20 text-right">Runs</div>
                 <div className="w-20 text-right">CTR</div>
                 <div className="w-32 text-right">Modified</div>
                 <div className="w-8"></div>
            </div>

            {/* Table Rows */}
            <div className="space-y-3">
                 {automations.map((row) => (
                     <div 
                        key={row.id} 
                        className="bg-white border border-gray-200 rounded-lg p-4 flex items-center shadow-sm hover:shadow-md transition-all group cursor-pointer"
                        onClick={() => handleEdit(row.id)}
                     >
                         <div className="w-8" onClick={(e) => e.stopPropagation()}>
                            <input type="checkbox" className="rounded border-gray-300 text-blue-600" />
                         </div>
                         <div className="flex-1">
                             <div className="font-bold text-gray-900 text-sm">
                                 {row.name}
                             </div>
                             <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                                 <LayoutGrid size={12} /> Flow
                             </div>
                         </div>
                         <div className="w-20 text-right text-sm text-gray-900 font-medium">{row.runs}</div>
                         <div className="w-20 text-right text-sm text-gray-400">{row.ctr}</div>
                         <div className="w-32 text-right text-sm text-gray-400">
                             {formatTimeAgo(row.lastModified)}
                         </div>
                         <div className="w-8 text-right opacity-0 group-hover:opacity-100">
                             <button 
                                onClick={(e) => handleDelete(row.id, e)}
                                className="text-gray-400 hover:text-red-500 transition-colors p-1"
                             >
                                 <Trash2 size={16} />
                             </button>
                         </div>
                     </div>
                 ))}
                 
                 {automations.length === 0 && (
                     <div className="text-center py-12 bg-gray-50 border border-dashed rounded-xl">
                         <p className="text-gray-500">No automations found. Create one to get started!</p>
                     </div>
                 )}
            </div>
        </div>

        {/* Template Modal */}
        {showTemplateModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center animate-fade-in p-4">
                <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
                    <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                        <div className="flex items-center gap-4">
                            <h2 className="text-lg font-bold text-gray-900">New Automation</h2>
                            <div className="h-6 w-px bg-gray-300"></div>
                            <span className="text-sm text-gray-500">Select a template or start from scratch</span>
                        </div>
                        <button onClick={() => setShowTemplateModal(false)} className="text-gray-400 hover:text-gray-600">
                            <X size={24} />
                        </button>
                    </div>
                    
                    <div className="p-8 overflow-y-auto bg-gray-50 flex-1">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Start From Scratch */}
                            <button 
                                onClick={handleCreateNew}
                                className="bg-[#FFF8E1] border-2 border-[#FFE082] rounded-xl p-6 text-left hover:shadow-lg transition-all group relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-3">
                                    <div className="w-8 h-8 rounded-full bg-[#FFE082] flex items-center justify-center text-amber-700">
                                        <Plus size={20} />
                                    </div>
                                </div>
                                <h3 className="font-bold text-gray-900 text-lg mt-8 mb-2">Start From Scratch</h3>
                                <p className="text-gray-600 text-sm">Build your automation flow manually using the visual editor.</p>
                            </button>

                            {/* Templates */}
                            <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer group">
                                <h3 className="font-bold text-gray-900 text-lg mb-2">Capture customer data</h3>
                                <p className="text-gray-500 text-sm mb-6">Use a lead magnet to capture qualified emails</p>
                                <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
                                    <LayoutGrid size={14} /> Flow Builder
                                </div>
                            </div>

                            <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer group">
                                <h3 className="font-bold text-gray-900 text-lg mb-2">Quiz to qualify leads</h3>
                                <p className="text-gray-500 text-sm mb-6">Run a quiz for your audience.</p>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
                                        <LayoutGrid size={14} /> Flow Builder
                                    </div>
                                    <span className="bg-blue-100 text-blue-600 text-[10px] font-bold px-1.5 py-0.5 rounded">PRO</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default AutomationView;