import { scValToNative } from '@stellar/stellar-sdk';

/**
 * Indexes Soroban events for a specific contract over the last 7 days.
 * Calculates metrics like Total Transactions, DAU, and Volume.
 */
export const indexContractMetrics = async (server, contractId) => {
  try {
    const latestLedgerResponse = await server.getLatestLedger();
    const currentLedger = latestLedgerResponse.sequence;
    
    // Approximate ledgers for 7 days (assuming 5s per ledger)
    const SECONDS_IN_7_DAYS = 7 * 24 * 60 * 60;
    const LEDGER_TIME_SECONDS = 5;
    const ledgersToScan = SECONDS_IN_7_DAYS / LEDGER_TIME_SECONDS;
    const startLedger = Math.max(1, currentLedger - ledgersToScan);

    const eventsResponse = await server.getEvents({
      startLedger: startLedger,
      filters: [
        {
          type: 'contract',
          contractIds: [contractId],
        },
      ],
    });

    const events = eventsResponse.events || [];
    
    const metricsMap = {
      totalTransactions: events.length,
      uniqueUsers: new Set(),
      dailyActiveUsers: {}, // date string -> Set of users
      totalVolume: 0,
      recentWalletsMap: new Map(), // address -> { timestamp, type }
      volumeByDay: {}, // date string -> volume
    };

    events.forEach(event => {
      // Soroban events format: topics[0] is usually the event name
      const topic0 = event.topic[0] ? scValToNative(event.topic[0]) : null;
      const ledgerDate = new Date(event.ledgerClosedAt).toISOString().split('T')[0];
      
      // Extract user address from topics or value
      let userAddress = null;
      try {
        // Search topics for a Stellar address (G...)
        for (let i = 0; i < event.topic.length; i++) {
          const val = scValToNative(event.topic[i]);
          if (typeof val === 'string' && val.startsWith('G') && val.length === 56) {
            userAddress = val;
            break;
          }
        }
        
        // If not found in topics, check the value (decoding if necessary)
        if (!userAddress && event.value) {
          const val = scValToNative(event.value);
          if (typeof val === 'string' && val.startsWith('G') && val.length === 56) {
            userAddress = val;
          }
        }
      } catch (e) {
        // Fallback or ignore if cannot parse
      }

      if (userAddress) {
        metricsMap.uniqueUsers.add(userAddress);
        
        // Track Daily Active Users
        if (!metricsMap.dailyActiveUsers[ledgerDate]) {
          metricsMap.dailyActiveUsers[ledgerDate] = new Set();
        }
        metricsMap.dailyActiveUsers[ledgerDate].add(userAddress);

        // Track/Update recent wallets (keep the most recent timestamp)
        const existing = metricsMap.recentWalletsMap.get(userAddress);
        if (!existing || new Date(event.ledgerClosedAt) > new Date(existing.timestamp)) {
          metricsMap.recentWalletsMap.set(userAddress, {
            address: userAddress,
            timestamp: event.ledgerClosedAt,
            type: topic0 || 'interaction'
          });
        }
      }

      // Calculate Volume (looking for 'stake', 'deposit', or 'mint' events)
      const eventName = typeof topic0 === 'string' ? topic0.toLowerCase() : '';
      if (['deposit', 'stake', 'mint', 'transfer'].includes(eventName)) {
        try {
          // Usually the value is the amount for these event types
          const amountVal = scValToNative(event.value);
          const amount = Number(amountVal) / 10_000_000; // Standard 7 decimal adjustment
          
          if (!isNaN(amount) && amount > 0) {
            metricsMap.totalVolume += amount;
            metricsMap.volumeByDay[ledgerDate] = (metricsMap.volumeByDay[ledgerDate] || 0) + amount;
          }
        } catch (e) {
          // Skip if value is not an amount
        }
      }
    });

    // Final formatting for component consumption
    return {
      totalTransactions: metricsMap.totalTransactions,
      totalUsers: metricsMap.uniqueUsers.size,
      totalVolume: metricsMap.totalVolume.toFixed(2),
      dau: Object.keys(metricsMap.dailyActiveUsers).map(date => ({
        date,
        count: metricsMap.dailyActiveUsers[date].size
      })).sort((a, b) => a.date.localeCompare(b.date)),
      volumeHistory: Object.keys(metricsMap.volumeByDay).map(date => ({
        date,
        volume: metricsMap.volumeByDay[date]
      })).sort((a, b) => a.date.localeCompare(b.date)),
      recentWallets: Array.from(metricsMap.recentWalletsMap.values())
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 30)
    };
  } catch (error) {
    console.error('Indexing failed:', error);
    throw error;
  }
};
