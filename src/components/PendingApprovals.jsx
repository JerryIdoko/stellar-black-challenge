import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, Shield, UserPlus, Send, XCircle, ChevronRight, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MultisigManager } from '../utils/multisig';
import toast from 'react-hot-toast';

const PendingApprovals = ({ currentAddress, onSign, onExecute }) => {
  const [pendingTxs, setPendingTxs] = useState([]);
  const [approvers, setApprovers] = useState([]);
  const [newApprover, setNewApprover] = useState('');
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'history'

  useEffect(() => {
    refreshData();
    // Refresh every 5 seconds for simulation
    const interval = setInterval(refreshData, 5000);
    return () => clearInterval(interval);
  }, []);

  const refreshData = () => {
    setPendingTxs(MultisigManager.getPendingTransactions());
    setApprovers(MultisigManager.getApprovers());
  };

  const handleAddApprover = () => {
    if (!newApprover.startsWith('G') || newApprover.length !== 56) {
      return toast.error('Invalid Stellar address');
    }
    MultisigManager.addApprover(newApprover);
    setNewApprover('');
    refreshData();
    toast.success('Approver added successfully');
  };

  const isApprover = approvers.includes(currentAddress);

  const filteredTxs = pendingTxs.filter(tx => 
    activeTab === 'pending' ? tx.status === 'PENDING' : tx.status === 'EXECUTED'
  ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="mt-12">
      <div className="flex flex-col md:flex-row gap-6 items-start lg:items-stretch">
        
        {/* Approvers List Card */}
        <div className="glass-card w-full md:w-80 p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-brand-primary/10 rounded-lg">
              <Shield className="w-5 h-5 text-brand-primary" />
            </div>
            <h3 className="font-bold text-lg">Approvers</h3>
          </div>

          <div className="space-y-3 mb-6 flex-grow">
            {approvers.length === 0 ? (
              <p className="text-white/30 text-sm italic">No approvers added yet.</p>
            ) : (
              approvers.map((addr, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-white/5 rounded-xl border border-white/5 text-xs">
                   <div className={`w-2 h-2 rounded-full ${addr === currentAddress ? 'bg-green-500' : 'bg-white/20'}`} />
                   <span className="truncate flex-grow">{addr.slice(0, 6)}...{addr.slice(-6)}</span>
                   {addr === currentAddress && <span className="text-[10px] text-brand-primary font-bold uppercase">You</span>}
                </div>
              ))
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-white/5">
            <div className="relative">
              <input 
                type="text"
                placeholder="G..."
                value={newApprover}
                onChange={(e) => setNewApprover(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-primary"
              />
            </div>
            <button 
              onClick={handleAddApprover}
              className="w-full btn-primary !py-2 !text-xs flex items-center justify-center gap-2"
            >
              <UserPlus className="w-3 h-3" />
              <span>Add Approver</span>
            </button>
          </div>
        </div>

        {/* Transactions Card */}
        <div className="glass-card flex-grow p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-brand-secondary/10 rounded-lg">
                <Activity className="w-5 h-5 text-brand-secondary" />
              </div>
              <h3 className="font-bold text-xl">Multisig Pipeline</h3>
            </div>
            
            <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
              <button 
                onClick={() => setActiveTab('pending')}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'pending' ? 'bg-brand-primary text-brand-dark' : 'text-white/40 hover:text-white'}`}
              >
                Pending
                {pendingTxs.filter(t => t.status === 'PENDING').length > 0 && (
                  <span className="ml-2 px-1.5 bg-brand-dark/20 rounded-md text-[10px]">
                    {pendingTxs.filter(t => t.status === 'PENDING').length}
                  </span>
                )}
              </button>
              <button 
                onClick={() => setActiveTab('history')}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'history' ? 'bg-brand-primary text-brand-dark' : 'text-white/40 hover:text-white'}`}
              >
                History
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredTxs.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-12 text-center"
                >
                  <p className="text-white/30 italic">No {activeTab} transactions found.</p>
                </motion.div>
              ) : (
                filteredTxs.map((tx) => (
                  <motion.div 
                    key={tx.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/[0.08] transition-all group relative overflow-hidden"
                  >
                    <div className="flex flex-col sm:flex-row justify-between gap-4 relative z-10">
                      <div className="flex gap-4">
                        <div className={`p-3 rounded-xl h-fit ${tx.status === 'EXECUTED' ? 'bg-green-500/10 text-green-500' : 'bg-brand-primary/10 text-brand-primary'}`}>
                          {tx.status === 'EXECUTED' ? <CheckCircle2 /> : <Clock />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-lg uppercase">{tx.type}</span>
                            <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded uppercase tracking-widest text-white/40">#{tx.id.slice(-4)}</span>
                          </div>
                          <p className="text-white/40 text-sm mb-3">Created by {tx.creator.slice(0, 6)}...{tx.creator.slice(-6)}</p>
                          
                          <div className="flex items-center gap-3">
                            <div className="flex -space-x-2">
                              {[...Array(MultisigManager.getThreshold(tx.vaultId))].map((_, i) => (
                                <div 
                                  key={i} 
                                  className={`w-6 h-6 rounded-full border-2 border-brand-dark flex items-center justify-center text-[10px] font-bold ${
                                    i < tx.signatures.length ? 'bg-brand-primary text-brand-dark' : 'bg-white/10 text-white/20'
                                  }`}
                                >
                                  {i < tx.signatures.length ? <CheckCircle2 className="w-3 h-3" /> : (i + 1)}
                                </div>
                              ))}
                            </div>
                            <span className="text-xs font-bold text-white/60">
                              {tx.signatures.length} of {MultisigManager.getThreshold(tx.vaultId)} Required
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col justify-between items-end gap-3">
                        <span className="text-xs text-white/20">{new Date(tx.createdAt).toLocaleTimeString()}</span>
                        
                        {tx.status === 'PENDING' && (
                          <div className="flex gap-2">
                            {isApprover && !tx.signatures.find(s => s.address === currentAddress) ? (
                              <button 
                                onClick={() => onSign(tx)}
                                className="px-4 py-2 bg-brand-primary text-brand-dark rounded-xl text-xs font-bold hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                              >
                                <Send className="w-3 h-3" />
                                Approve
                              </button>
                            ) : tx.signatures.length >= MultisigManager.getThreshold(tx.vaultId) ? (
                                <button 
                                  onClick={() => onExecute(tx)}
                                  className="px-4 py-2 bg-green-500 text-white rounded-xl text-xs font-bold hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(34,197,94,0.3)] animate-pulse"
                                >
                                  <ChevronRight className="w-3 h-3" />
                                  Execute
                                </button>
                            ) : (
                              <div className="px-4 py-2 bg-white/5 text-white/30 rounded-xl text-xs font-bold cursor-not-allowed">
                                Awaiting Signatures
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    {tx.status === 'PENDING' && tx.signatures.length >= MultisigManager.getThreshold(tx.vaultId) && (
                      <div className="absolute inset-0 bg-green-500/5 pointer-events-none border border-green-500/20 rounded-2xl" />
                    )}
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PendingApprovals;
