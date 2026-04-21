
export const MultisigManager = {
  getApprovers: (vaultId = 'default') => {
    const approvers = localStorage.getItem(`vault_approvers_${vaultId}`);
    return approvers ? JSON.parse(approvers) : [];
  },

  addApprover: (address, vaultId = 'default') => {
    const approvers = MultisigManager.getApprovers(vaultId);
    if (!approvers.includes(address)) {
      approvers.push(address);
      localStorage.setItem(`vault_approvers_${vaultId}`, JSON.stringify(approvers));
    }
  },

  getPendingTransactions: () => {
    const txs = localStorage.getItem('pending_txs');
    return txs ? JSON.parse(txs) : [];
  },

  createPendingTransaction: (xdr, type, creator, vaultId = 'default') => {
    const txs = MultisigManager.getPendingTransactions();
    const newTx = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      xdr,
      type,
      creator,
      vaultId,
      signatures: [], // Array of { address, signature }
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    txs.push(newTx);
    localStorage.setItem('pending_txs', JSON.stringify(txs));
    return newTx;
  },

  addSignature: (txId, address, signedXdr) => {
    const txs = MultisigManager.getPendingTransactions();
    const txIndex = txs.findIndex(t => t.id === txId);
    if (txIndex > -1) {
      // Check if already signed
      if (txs[txIndex].signatures.find(s => s.address === address)) {
        throw new Error('Already signed by this address');
      }
      txs[txIndex].signatures.push({ address });
      txs[txIndex].xdr = signedXdr; // Store the latest XDR with all signatures
      localStorage.setItem('pending_txs', JSON.stringify(txs));
    }
  },

  getThreshold: (vaultId = 'default') => {
    // For this demo/challenge, we'll return 2 as the threshold
    // In a real app, this could be stored per vault
    return 2;
  },

  isReadyToExecute: (txId) => {
    const txs = MultisigManager.getPendingTransactions();
    const tx = txs.find(t => t.id === txId);
    if (!tx) return false;
    const threshold = MultisigManager.getThreshold(tx.vaultId);
    return tx.signatures.length >= threshold;
  },

  markAsExecuted: (txId) => {
    const txs = MultisigManager.getPendingTransactions();
    const txIndex = txs.findIndex(t => t.id === txId);
    if (txIndex > -1) {
      txs[txIndex].status = 'EXECUTED';
      localStorage.setItem('pending_txs', JSON.stringify(txs));
    }
  }
};
