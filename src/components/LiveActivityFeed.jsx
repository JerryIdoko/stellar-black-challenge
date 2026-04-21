import React, { useState, useEffect } from 'react';
import { SorobanRpc, xdr, scValToNative } from '@stellar/stellar-sdk';
import { RPC_URL, STAKING_CONTRACT_ID } from '../constants';
import { Activity, Zap } from 'lucide-react';

const server = new SorobanRpc.Server(RPC_URL);

const LiveActivityFeed = () => {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await server.getEvents({
          filters: [
            {
              type: 'contract',
              contractIds: [STAKING_CONTRACT_ID],
              topics: [['*', '*', '*']], // Capture all for now, filter in JS
            },
          ],
          startLedger: 0, // In production, use current ledger minus a window
        });

        const newEvents = response.events.map(event => {
          const topics = event.topic.map(t => scValToNative(xdr.ScVal.fromXDR(t, 'base64')));
          const value = scValToNative(xdr.ScVal.fromXDR(event.value, 'base64'));
          
          // topics[0] is 'staking', topics[1] is 'stake' or 'unstake'
          const type = topics[1];
          const [user, amount] = value;

          return {
            id: event.id,
            type,
            user: user.toString(),
            amount: (Number(amount) / 10000000).toFixed(2), // Assumes 7 decimals
            timestamp: new Date().toLocaleTimeString(),
          };
        }).reverse();

        setEvents(prev => {
          const existingIds = new Set(prev.map(e => e.id));
          const filtered = newEvents.filter(e => !existingIds.has(e.id));
          return [...filtered, ...prev].slice(0, 10);
        });
      } catch (error) {
        console.error('Failed to fetch events:', error);
      }
    };

    const interval = setInterval(fetchEvents, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-card p-6 mt-10">
      <div className="flex items-center space-x-2 mb-6">
        <div className="p-2 bg-brand-primary/20 rounded-lg animate-pulse">
          <Activity className="w-5 h-5 text-brand-primary" />
        </div>
        <h3 className="text-xl font-bold">Live Activity Feed</h3>
      </div>

      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {events.length === 0 && (
          <div className="text-center py-10 text-white/20">
            <p>Waiting for network activity...</p>
          </div>
        )}
        {events.map((event) => (
          <div 
            key={event.id}
            className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 animate-in slide-in-from-right-4 duration-500"
          >
            <div className="flex items-center space-x-4">
              <div className={`p-2 rounded-lg ${event.type === 'stake' ? 'bg-green-500/10' : 'bg-orange-500/10'}`}>
                <Zap className={`w-4 h-4 ${event.type === 'stake' ? 'text-green-500' : 'text-orange-500'}`} />
              </div>
              <div>
                <p className="text-sm">
                  <span className="font-mono text-brand-primary">Wallet {event.user.slice(0, 4)}...{event.user.slice(-4)}</span>
                  {' '}just {event.type}d{' '}
                  <span className="font-bold">{event.amount} XLM</span>
                </p>
                <p className="text-[10px] text-white/30 uppercase tracking-widest mt-1">{event.timestamp}</p>
              </div>
            </div>
            <div className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${event.type === 'stake' ? 'bg-green-500/20 text-green-500' : 'bg-orange-500/20 text-orange-500'}`}>
              {event.type}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LiveActivityFeed;
