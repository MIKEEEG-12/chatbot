import React, { useState } from 'react';
import { Contact } from '../../types';
import { Search, Filter, Download, MoreHorizontal, User, Upload, Ghost } from 'lucide-react';

const ContactsView: React.FC = () => {
  const [filter, setFilter] = useState('');
  // Data cleared as requested - starts empty
  const [contacts, setContacts] = useState<Contact[]>([]);

  return (
    <div className="flex h-full font-sans">
      {/* Filters Sidebar */}
      <div className="w-64 border-r bg-white py-6 px-4 space-y-8 hidden lg:block">
        <div>
          <h3 className="font-bold text-gray-900 mb-1 flex items-center gap-2">
              Segments <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded font-bold">PRO</span>
          </h3>
          <p className="text-xs text-gray-500 mb-4">Apply filter(s) to your contacts to create your first Segment</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-gray-900">Subscription Lists</h3>
            <span className="text-xs text-gray-400">Contacts</span>
          </div>
          <div className="space-y-1">
             <div className="flex justify-between items-center text-sm text-gray-600 hover:bg-gray-50 p-2 rounded cursor-pointer">
                 <span>Promo & Updates</span>
                 <span>0</span>
             </div>
          </div>
        </div>
        
        <div>
            <h3 className="font-bold text-gray-900 mb-2">Tags</h3>
            <button className="text-blue-600 text-sm hover:underline">+ Add Tag</button>
        </div>
      </div>

      {/* Main Table */}
      <div className="flex-1 flex flex-col bg-gray-50/50">
        {/* Header */}
        <div className="bg-white border-b px-8 py-5 flex justify-between items-center">
           <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
           <div className="flex gap-3">
               <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50">Create New Contact</button>
               <button className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">Import</button>
           </div>
        </div>

        {/* Toolbar */}
        <div className="bg-white border-b px-8 py-3 flex justify-between items-center">
            <div className="flex items-center gap-4">
                 <button className="flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm font-medium">
                     <Filter size={18} /> Filter
                 </button>
                 <div className="h-6 w-px bg-gray-300"></div>
                 <div className="flex items-center gap-2 text-gray-500">
                     <Search size={18} />
                     <input 
                        type="text" 
                        placeholder="Search" 
                        className="outline-none text-sm w-48"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                     />
                 </div>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">0 selected of 0 total</span>
                <button className="px-3 py-1.5 bg-gray-100 text-gray-400 rounded text-sm font-medium" disabled>Bulk Actions</button>
            </div>
        </div>

        {/* List */}
        <div className="overflow-auto flex-1 p-8">
          <div className="bg-white border rounded-lg shadow-sm overflow-hidden min-h-[400px]">
            <table className="w-full text-left">
              <thead className="bg-white border-b">
                <tr>
                  <th className="w-12 px-4 py-3"><input type="checkbox" className="rounded border-gray-300" /></th>
                  <th className="px-4 py-3 text-sm font-bold text-gray-900">Avatar</th>
                  <th className="px-4 py-3 text-sm font-bold text-gray-900">Name</th>
                  <th className="px-4 py-3 text-sm font-bold text-gray-900">Gender</th>
                  <th className="px-4 py-3 text-sm font-bold text-gray-900">Status</th>
                  <th className="px-4 py-3 text-sm font-bold text-gray-900">Subscribed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {contacts.map(contact => (
                  <tr key={contact.id} className="hover:bg-gray-50 transition-colors group cursor-pointer">
                    <td className="px-4 py-4"><input type="checkbox" className="rounded border-gray-300" /></td>
                    <td className="px-4 py-4">
                         <img src={contact.avatar} alt="" className="w-10 h-10 rounded-full border bg-gray-100" />
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-medium text-gray-900">{contact.name}</span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">Unknown</td>
                    <td className="px-4 py-4 text-sm text-gray-600">Subscribed</td>
                    <td className="px-4 py-4 text-sm text-gray-600">
                      {contact.lastActive}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {contacts.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full py-20 text-gray-400">
                    <Ghost size={48} className="mb-4 opacity-20" />
                    <p className="text-sm font-medium">No contacts found</p>
                    <p className="text-xs mt-1 opacity-70">New subscribers from Facebook will appear here automatically.</p>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactsView;