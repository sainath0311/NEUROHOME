import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../../lib/firebase';
import { collection, onSnapshot, doc, updateDoc, query } from 'firebase/firestore';
import { User, Shield, ShieldCheck, Mail, Calendar, MoreVertical, Search, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';

interface UserData {
  id: string;
  email: string;
  role: string;
  lastLogin: number;
  status: 'active' | 'pending' | 'suspended';
}

export default function UserManagement({ userProfile }: { userProfile: any }) {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [permissionError, setPermissionError] = useState(false);

  useEffect(() => {
    if (userProfile?.role !== 'admin') {
      setLoading(false);
      return;
    }

    const q = collection(db, 'users');
    const unsub = onSnapshot(q, (snapshot) => {
      const userList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as UserData[];
      setUsers(userList);
      setLoading(false);
      setPermissionError(false);
    }, (error) => {
      console.error("Firestore Listen Error:", error);
      if (error.code === 'permission-denied') {
        setPermissionError(true);
      }
      toast.error("Failed to synchronize user mesh");
      setLoading(false);
    });

    return () => unsub();
  }, [userProfile]);

  const toggleAdmin = async (userId: string, currentRole: string) => {
    if (userProfile?.role !== 'admin') {
      toast.error("Unauthorized operation");
      return;
    }
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: newRole
      });
      toast.success(`Broadcasting authority update: ${newRole.toUpperCase()}`);
    } catch (error) {
      toast.error("Authority delegation failed");
    }
  };

  const filteredUsers = users.filter(u => 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (userProfile?.role !== 'admin' || permissionError) {
    return (
      <div className="bg-[#111111] rounded-3xl border border-white/5 p-20 flex flex-col items-center justify-center text-center">
        <Shield className="w-16 h-16 text-red-500/20 mb-6" />
        <h3 className="text-xl font-light text-white mb-2 tracking-tight">Access Restricted</h3>
        <p className="text-xs text-prestige-ink/30 font-light max-w-sm">
          Neural authorization failure. This module requires level 7 administrative clearance.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#111111] rounded-3xl border border-white/5 p-8 shadow-xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h3 className="text-2xl font-light tracking-tight text-white mb-1">Access Directory</h3>
          <p className="text-[10px] uppercase tracking-[0.2em] text-prestige-ink/20 font-bold italic">Identity Registry // Permission Nodes</p>
        </div>
        
        <div className="relative group w-full md:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-hover:text-amber-500 transition-colors" />
          <input 
            type="text" 
            placeholder="PROBE IDENTITY..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 px-12 py-3 rounded-xl text-[11px] font-mono focus:outline-none focus:border-amber-500/30 transition-all placeholder:text-white/10 text-white"
          />
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-none">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5">
              <th className="pb-6 text-[10px] uppercase tracking-widest text-prestige-ink/20 font-bold px-4">Identity</th>
              <th className="pb-6 text-[10px] uppercase tracking-widest text-prestige-ink/20 font-bold px-4">Role</th>
              <th className="pb-6 text-[10px] uppercase tracking-widest text-prestige-ink/20 font-bold px-4">Node Status</th>
              <th className="pb-6 text-[10px] uppercase tracking-widest text-prestige-ink/20 font-bold px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.02]">
            <AnimatePresence>
              {filteredUsers.map((user) => (
                <motion.tr 
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="group hover:bg-white/[0.02] transition-colors"
                >
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/5 group-hover:border-amber-500/20 transition-all">
                        <User className="w-4 h-4 text-prestige-ink/40 group-hover:text-amber-500 transition-colors" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{user.email}</p>
                        <div className="flex items-center gap-2 opacity-30">
                          <Mail className="w-3 h-3" />
                          <span className="text-[10px] font-mono tracking-tighter uppercase">{user.id.slice(0, 8)}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-6 px-4">
                    <div className={cn(
                      "inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[9px] uppercase tracking-widest font-bold",
                      user.role === 'admin' 
                        ? "bg-amber-500/10 border-amber-500/20 text-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.1)]" 
                        : "bg-white/5 border-white/10 text-prestige-ink/30"
                    )}>
                      {user.role === 'admin' ? <ShieldCheck className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                      {user.role}
                    </div>
                  </td>
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        user.status === 'active' ? "bg-green-500" : user.status === 'pending' ? "bg-amber-500" : "bg-red-500"
                      )} />
                      <span className="text-[10px] uppercase tracking-widest font-bold opacity-30">{user.status}</span>
                    </div>
                  </td>
                  <td className="py-6 px-4 text-right">
                    <button 
                      onClick={() => toggleAdmin(user.id, user.role)}
                      className="p-2 hover:bg-white/5 rounded-lg transition-colors text-prestige-ink/20 hover:text-amber-500"
                      title={user.role === 'admin' ? "Revoke Admin" : "Grant Admin"}
                    >
                      {user.role === 'admin' ? <Shield className="w-4 h-4 text-red-500/60" /> : <ShieldCheck className="w-4 h-4" />}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
        
        {filteredUsers.length === 0 && !loading && (
          <div className="py-20 flex flex-col items-center justify-center opacity-20">
            <User className="w-12 h-12 mb-4" />
            <p className="text-[10px] uppercase tracking-widest font-bold">No Neural Entities Found</p>
          </div>
        )}
      </div>
    </div>
  );
}
