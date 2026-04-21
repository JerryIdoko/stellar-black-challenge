import React, { useState, useEffect } from 'react';
import { SorobanRpc } from '@stellar/stellar-sdk';
import { RPC_URL, STAKING_CONTRACT_ID } from '../constants';
import { Users, ShieldAlert, Loader2, ArrowLeft, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

const server = new SorobanRpc.Server(RPC_URL);

const AdminDashboard = ({ onBack, onOpenMetrics }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUniqueUsers();
  }, []);

  const fetchUniqueUsers = async () => {
    setLoading(true);
    try {
      const latestLedgerResponse = await server.getLatestLedger();
      const startLedger = Math.max(1, latestLedgerResponse.sequence - 10000);

      const events = await server.getEvents({
        startLedger: startLedger,
        filters: [
          {
            type: 'contract',
            contractIds: [STAKING_CONTRACT_ID],
          },
        ],
      });

      const uniqueAddresses = new Set();
      
      events.events.forEach(event => {
        const eventData = JSON.stringify(event);
        const match = eventData.match(/G[A-Z0-9]{55}/g);
        if (match) {
          match.forEach(addr => uniqueAddresses.add(addr));
        }
      });

      setUsers(Array.from(uniqueAddresses));
    } catch (err) {
      console.error('Failed to fetch events:', err);
      setError('Failed to fetch contract activity.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 px-4 sm:px-6 max-w-5xl mx-auto pb-20">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-white/40 hover:text-white mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Application</span>
      </button>

      <div className="glass-card overflow-hidden">
        <div className="p-8 border-b border-white/5 bg-brand-primary/5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
            <div className="flex items-center gap-4">
              <ShieldAlert className="w-8 h-8 text-brand-primary" />
              <h1 className="text-3xl font-bold font-display tracking-tight">Proof of Interaction</h1>
            </div>
            <button 
              onClick={onOpenMetrics}
              className="flex items-center gap-2 px-4 py-2 bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary rounded-xl text-xs font-bold transition-all border border-brand-primary/20"
            >
              <BarChart3 className="w-4 h-4" />
              <span>View Protocol Analytics</span>
            </button>
          </div>
          <p className="text-white/50">Admin analytical view of unique contract participants.</p>
        </div>

        <div className="p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-12 h-12 text-brand-primary animate-spin mb-4" />
              <p className="text-white/40">Querying Soroban RPC for unique users...</p>
            </div>
          ) : error ? (
            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-red-400">
              {error}
            </div>
          ) : (
            <div className="space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/5 rounded-3xl p-8 border border-white/5">
                  <p className="text-white/40 text-sm font-bold uppercase tracking-widest mb-2">Total Unique Users</p>
                  <p className="text-7xl font-bold text-gradient tracking-tighter">
                    {users.length}
                  </p>
                </div>
                <div className="bg-white/5 rounded-3xl p-8 border border-white/5 flex flex-col justify-center">
                  <div className="flex items-center gap-3 text-brand-secondary mb-4">
                    <Users className="w-6 h-6" />
                    <span className="font-bold">Protocol Vitality</span>
                  </div>
                  <p className="text-white/50">
                    Target: 5 unique users for hackathon milestone. 
                    {users.length >= 5 ? ' ✅ Milestone Reached!' : ` ⏳ ${5 - users.length} more needed.`}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <span>Interacted Wallet Addresses</span>
                  <span className="px-2 py-0.5 bg-white/10 rounded-full text-xs text-white/60">{users.length}</span>
                </h3>
                
                {users.length === 0 ? (
                  <p className="text-white/30 italic text-center py-10 bg-white/5 rounded-2xl border border-dashed border-white/10">
                    No interactions found yet...
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {users.map((addr, idx) => (
                      <motion.div 
                        key={addr}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors group"
                      >
                        <code className="text-brand-primary text-sm">
                          {addr.slice(0, 8)}...{addr.slice(-8)}
                        </code>
                        <span className="text-[10px] text-white/20 group-hover:text-white/40 uppercase font-bold tracking-tighter px-2 py-1 border border-white/5 rounded">
                          verified
                        </span>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
