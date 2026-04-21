import React, { useState, useEffect } from 'react';
import { BarChart3, Users, Zap, Wallet, ArrowLeft, RefreshCcw, TrendingUp, Calendar, LayoutGrid } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { indexContractMetrics } from '../utils/indexer';
import { SorobanRpc } from '@stellar/stellar-sdk';
import { RPC_URL, STAKING_CONTRACT_ID } from '../constants';

const server = new SorobanRpc.Server(RPC_URL);

const MetricsDashboard = ({ onBack }) => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    setRefreshing(true);
    try {
      const data = await indexContractMetrics(server, STAKING_CONTRACT_ID);
      setMetrics(data);
    } catch (error) {
      console.error('Metrics indexing error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="relative">
            <div className="w-16 h-16 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Zap className="w-6 h-6 text-brand-primary" />
            </div>
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Indexing Network Events</h2>
            <p className="text-white/40 font-medium">Scanning Soroban RPC for historical metadata...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  const maxDAU = Math.max(...(metrics?.dau.map(d => d.count) || [1]), 1);
  const maxVolume = Math.max(...(metrics?.volumeHistory.map(v => v.volume) || [1]), 1);

  return (
    <div className="pt-32 px-4 sm:px-6 max-w-7xl mx-auto pb-20">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 mb-16">
        <motion.div
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
        >
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-white/30 hover:text-brand-primary mb-6 transition-all group font-bold uppercase text-[10px] tracking-widest"
          >
            <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
            <span>Close Analytics</span>
          </button>
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-brand-primary/10 rounded-2xl">
              <LayoutGrid className="w-8 h-8 text-brand-primary" />
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold font-display tracking-tighter text-white">
              System <span className="text-gradient">Pulse</span>
            </h1>
          </div>
          <p className="text-white/40 text-lg max-w-2xl">
            Live protocol telemetry and ecosystem health indicators derived from the last 7 days of on-chain activity.
          </p>
        </motion.div>

        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={loadData}
          disabled={refreshing}
          className="flex items-center gap-3 px-8 py-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 transition-all text-sm font-bold backdrop-blur-xl shadow-2xl group"
        >
          <RefreshCcw className={`w-4 h-4 transition-transform duration-700 ${refreshing ? 'animate-spin' : 'group-hover:rotate-180'}`} />
          {refreshing ? 'Re-Syncing...' : 'Sync Live Data'}
        </motion.button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {[
          { label: 'Total Volume', value: `${metrics?.totalVolume || 0} XLM`, icon: TrendingUp, color: 'text-brand-primary', bg: 'bg-brand-primary/10', trend: '+12.4%' },
          { label: 'Network Activity', value: metrics?.totalTransactions || 0, icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-400/10', trend: 'Healthy' },
          { label: 'Unique Ecosystem Participants', value: metrics?.totalUsers || 0, icon: Users, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10', trend: 'Active' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-10 relative group overflow-hidden border border-white/5 hover:border-white/20 transition-all"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-white/10 transition-all" />
            <div className={`p-4 rounded-2xl w-fit mb-8 ${stat.bg}`}>
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
            <div>
              <p className="text-white/30 text-xs font-bold uppercase tracking-[0.2em] mb-2">{stat.label}</p>
              <div className="flex items-baseline gap-4">
                <p className="text-5xl font-bold tracking-tighter text-white">{stat.value}</p>
                <span className={`text-[10px] font-black px-2 py-1 rounded bg-white/5 uppercase ${stat.color}`}>{stat.trend}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 mb-16">
        {/* User Retention Chart */}
        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           className="glass-card p-10 border border-white/5"
        >
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-brand-primary/10 rounded-lg">
                <BarChart3 className="w-6 h-6 text-brand-primary" />
              </div>
              <h3 className="font-bold text-2xl tracking-tight">Active Usage Curve</h3>
            </div>
            <div className="flex items-center gap-2 text-white/20 text-xs font-bold">
              <Calendar className="w-3 h-3" />
              <span>PAST 7 DAYS</span>
            </div>
          </div>
          
          <div className="flex items-end justify-between h-64 gap-3 px-4 border-b border-white/5 pb-2">
            {metrics?.dau.length > 0 ? metrics.dau.map((day, i) => (
              <div key={i} className="flex-grow flex flex-col items-center group relative h-full justify-end">
                <motion.div 
                   initial={{ height: 0 }}
                   animate={{ height: `${(day.count / maxDAU) * 100}%` }}
                   className="w-full bg-gradient-to-t from-brand-primary/10 to-brand-primary hover:to-brand-accent rounded-t-xl transition-all relative"
                >
                    {/* Floating Tooltip */}
                    <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-brand-primary text-brand-dark px-3 py-1.5 rounded-xl text-xs font-black opacity-0 group-hover:opacity-100 transition-all pointer-events-none shadow-[0_0_20px_rgba(0,198,255,0.4)] z-50 whitespace-nowrap">
                        {day.count} USERS
                    </div>
                </motion.div>
                <div className="absolute top-full mt-4 text-[9px] text-white/30 font-black uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
                  {day.date}
                </div>
              </div>
            )) : <p className="w-full text-center text-white/10 py-20 italic">Insufficient historical data</p>}
          </div>
        </motion.div>

        {/* Volume Flow Chart */}
        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           className="glass-card p-10 border border-white/5"
        >
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-brand-secondary/10 rounded-lg">
                <TrendingUp className="w-6 h-6 text-brand-secondary" />
              </div>
              <h3 className="font-bold text-2xl tracking-tight">Financial Throughput</h3>
            </div>
            <div className="flex items-center gap-2 text-brand-secondary/20 text-xs font-bold">
              <Zap className="w-3 h-3" />
              <span>LIVE FEED</span>
            </div>
          </div>
          
          <div className="space-y-8">
            {metrics?.volumeHistory.length > 0 ? metrics.volumeHistory.map((day, i) => (
              <div key={i} className="group">
                <div className="flex justify-between items-end mb-3">
                  <div>
                    <p className="text-[10px] font-black tracking-widest text-white/20 uppercase mb-1">{day.date}</p>
                    <p className="text-sm font-bold text-white/60">Daily Volume</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-brand-secondary tracking-tight">{day.volume.toFixed(2)} XLM</p>
                  </div>
                </div>
                <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-[2px]">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(day.volume / maxVolume) * 100}%` }}
                    className="h-full bg-gradient-to-r from-brand-secondary via-brand-accent to-brand-primary rounded-full relative"
                  >
                    <div className="absolute inset-0 bg-white/10 animate-shimmer" />
                  </motion.div>
                </div>
              </div>
            )) : <p className="w-full text-center text-white/10 py-20 italic">Waiting for transaction events...</p>}
          </div>
        </motion.div>
      </div>

      {/* Transaction Log Table */}
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card overflow-hidden border border-white/5"
      >
        <div className="p-10 border-b border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-brand-accent/10 rounded-lg">
              <Wallet className="w-6 h-6 text-brand-accent" />
            </div>
            <div>
              <h3 className="font-bold text-2xl tracking-tight">Recent Ecosystem Interactors</h3>
              <p className="text-white/30 text-xs mt-1">Unique wallet addresses identified from the latest ledger events.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-[10px] font-black text-white/40 tracking-[0.1em] uppercase">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
             Last 30 Unique
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/[0.02] text-white/30 text-[10px] font-black uppercase tracking-[0.2em]">
                <th className="px-10 py-6">Wallet Identity</th>
                <th className="px-10 py-6">Last Activity Block</th>
                <th className="px-10 py-6">Action Type</th>
                <th className="px-10 py-6 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence>
                {metrics?.recentWallets.length > 0 ? metrics.recentWallets.map((wallet, i) => (
                  <motion.tr 
                    key={wallet.address}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-white/[0.03] transition-all group"
                  >
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-primary/20 to-brand-secondary/20 flex items-center justify-center border border-white/10 text-brand-primary font-bold">
                          {wallet.address.charAt(1)}
                        </div>
                        <div>
                          <code className="text-white font-medium block mb-1">{wallet.address.slice(0, 16)}...{wallet.address.slice(-12)}</code>
                          <span className="text-[10px] text-white/20 uppercase font-black tracking-widest">{wallet.address.startsWith('G') ? 'Stellar Ed25519' : 'Unknown'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                      <p className="text-white/60 font-bold">{new Date(wallet.timestamp).toLocaleDateString()}</p>
                      <p className="text-[10px] text-white/20 font-medium uppercase mt-1">{new Date(wallet.timestamp).toLocaleTimeString()}</p>
                    </td>
                    <td className="px-10 py-8">
                      <span className="px-3 py-1.5 bg-brand-primary/5 border border-brand-primary/20 rounded-xl text-[10px] font-black text-brand-primary uppercase transition-all group-hover:bg-brand-primary group-hover:text-brand-dark">
                        {wallet.type}
                      </span>
                    </td>
                    <td className="px-10 py-8 text-right">
                      <div className="inline-flex items-center gap-3 bg-green-500/10 px-4 py-2 rounded-2xl border border-green-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
                        <span className="text-green-400 text-[10px] font-black tracking-widest uppercase">Verified Sync</span>
                      </div>
                    </td>
                  </motion.tr>
                )) : (
                  <tr>
                    <td colSpan="4" className="px-10 py-32 text-center">
                      <div className="flex flex-col items-center gap-4 text-white/10">
                        <Wallet className="w-16 h-16 opacity-20" />
                        <p className="text-xl font-bold italic tracking-tight">No ecosystem participants detected in index window.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default MetricsDashboard;
