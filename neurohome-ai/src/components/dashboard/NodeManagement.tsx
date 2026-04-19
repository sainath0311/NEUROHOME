import { useState, useMemo } from 'react';
import { Device } from '../../types';
import DeviceCard from './DeviceCard';
import { Search, Filter, Plus, LayoutGrid, List as ListIcon, Trash2, Edit3, Save } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../../lib/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { toast } from 'sonner';

interface NodeManagementProps {
  devices: Device[];
  onToggle: (id: string, status: boolean) => void;
}

export default function NodeManagement({ devices, onToggle }: NodeManagementProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Groups state management (could be moved to Firestore)
  const [groups, setGroups] = useState<{ id: string, name: string, deviceIds: string[] }[]>([]);
  const [showGroupCreator, setShowGroupCreator] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  const rooms = useMemo(() => Array.from(new Set(devices.map(d => d.room))), [devices]);
  const types = useMemo(() => Array.from(new Set(devices.map(d => d.type))), [devices]);

  const filteredDevices = useMemo(() => {
    return devices.filter(d => {
      const matchesSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRoom = selectedRoom ? d.room === selectedRoom : true;
      const matchesType = selectedType ? d.type === selectedType : true;
      return matchesSearch && matchesRoom && matchesType;
    });
  }, [devices, searchQuery, selectedRoom, selectedType]);

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) return;
    const newGroup = {
      id: Math.random().toString(36).substr(2, 9),
      name: newGroupName,
      deviceIds: []
    };
    setGroups([...groups, newGroup]);
    setNewGroupName('');
    setShowGroupCreator(false);
    toast.success(`Group "${newGroupName}" established`);
  };

  const onGroupAction = async (groupId: string, status: boolean) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    try {
      const promises = group.deviceIds.map(id => onToggle(id, status));
      await Promise.all(promises);
      toast.success(`Group ${group.name} synchronized`);
    } catch (error) {
      toast.error("Group sync failed");
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-light tracking-tight text-white mb-2">Neural Node Mesh</h2>
          <p className="text-xs text-prestige-ink/30 font-medium uppercase tracking-[0.2em] italic">Localized Control Protocols</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
          >
            {viewMode === 'grid' ? <ListIcon className="w-4 h-4 text-amber-500" /> : <LayoutGrid className="w-4 h-4 text-amber-500" />}
          </button>
          <button 
            onClick={() => setShowGroupCreator(true)}
            className="flex items-center gap-2 px-5 py-3 bg-amber-500 text-black rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" />
            Create Cluster
          </button>
        </div>
      </header>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative group md:col-span-2">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-hover:text-amber-500 transition-colors" />
          <input 
            type="text" 
            placeholder="FILTER NODES..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#111111] border border-white/5 px-12 py-3 rounded-2xl text-xs font-mono focus:outline-none focus:border-amber-500/30 transition-all placeholder:text-white/10 text-white"
          />
        </div>
        
        <select 
          value={selectedRoom || ''} 
          onChange={(e) => setSelectedRoom(e.target.value || null)}
          className="bg-[#111111] border border-white/5 px-6 py-3 rounded-2xl text-[10px] uppercase tracking-widest text-prestige-ink/40 font-bold focus:outline-none focus:border-amber-500/30 transition-all cursor-pointer"
        >
          <option value="">All Regions</option>
          {rooms.map(r => <option key={r} value={r}>{r}</option>)}
        </select>

        <select 
          value={selectedType || ''} 
          onChange={(e) => setSelectedType(e.target.value || null)}
          className="bg-[#111111] border border-white/5 px-6 py-3 rounded-2xl text-[10px] uppercase tracking-widest text-prestige-ink/40 font-bold focus:outline-none focus:border-amber-500/30 transition-all cursor-pointer"
        >
          <option value="">All Classes</option>
          {types.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Device Grid/List */}
      <AnimatePresence mode="popLayout">
        <motion.div 
          layout
          className={cn(
            "grid gap-6",
            viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
          )}
        >
          {filteredDevices.map(device => (
            <DeviceCard 
              key={device.id} 
              device={device} 
              onToggle={onToggle}
              isFullView={viewMode === 'list'}
            />
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Clusters (Groups) */}
      {groups.length > 0 && (
        <section className="mt-20 pt-20 border-t border-white/5">
          <div className="mb-10">
            <h3 className="text-xl font-light text-white mb-2">Neural Clusters</h3>
            <p className="text-[10px] uppercase tracking-[0.2em] text-prestige-ink/20 font-bold">Synchronized Multi-Node Execution</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map(group => (
              <div key={group.id} className="bg-[#111111] border border-white/5 p-8 rounded-3xl group hover:border-amber-500/20 transition-all relative">
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <h4 className="text-lg font-light text-white mb-1">{group.name}</h4>
                    <p className="text-[9px] text-prestige-ink/30 uppercase tracking-widest font-bold">{group.deviceIds.length} Nodes Linked</p>
                  </div>
                  <button className="p-2 text-prestige-ink/20 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex gap-4">
                  <button 
                    onClick={() => onGroupAction(group.id, true)}
                    className="flex-1 py-3 bg-white/5 border border-white/10 rounded-xl text-[9px] uppercase tracking-[0.2em] font-bold hover:bg-amber-500 hover:text-black hover:border-amber-500 transition-all"
                  >
                    Engage All
                  </button>
                  <button 
                    onClick={() => onGroupAction(group.id, false)}
                    className="flex-1 py-3 bg-white/5 border border-white/10 rounded-xl text-[9px] uppercase tracking-[0.2em] font-bold hover:bg-white/10 transition-all"
                  >
                    Silent All
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Group Creator Modal */}
      <AnimatePresence>
        {showGroupCreator && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 backdrop-blur-xl bg-black/60">
            <div className="absolute inset-0" onClick={() => setShowGroupCreator(false)} />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#0a0a0a] border border-white/5 p-10 rounded-[40px] w-full max-w-xl relative shadow-2xl"
            >
              <h3 className="text-2xl font-light text-white mb-8 tracking-tight">Establish Neural Cluster</h3>
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-widest text-prestige-ink/30 block mb-3">Cluster Nomenclature</label>
                  <input 
                    type="text" 
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="E.G. GUEST_WING_AMBIANCE"
                    className="w-full bg-white/5 border border-white/10 px-6 py-4 rounded-2xl text-xs font-mono focus:outline-none focus:border-amber-500 transition-all text-white uppercase"
                  />
                </div>
                <button 
                  onClick={handleCreateGroup}
                  className="w-full py-4 bg-amber-500 text-black rounded-2xl font-bold text-[11px] uppercase tracking-[0.3em] hover:bg-amber-400 transition-all"
                >
                  Establish Link
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
