# Security Policy

## Security Checklist

Before deploying to production, ensure the following security measures are verified:

### 1. Access Control Verification
- [ ] All administrative functions (e.g., `set_admin`, `upgrade_contract`) are protected by `require_auth` or equivalent Soroban authorization.
- [ ] Multisig logic requires the correct number of unique signatures before execution.
- [ ] Sensitive UI views (like the Analytics Dashboard) are restricted to authorized addresses or hidden behind secure authentication.

### 2. Reentrancy Protection
- [ ] All contract calls follow the "Checks-Effects-Interactions" pattern.
- [ ] State changes are performed *before* external token transfers or contract calls.
- [ ] Soroban's native cross-contract call security is leveraged to prevent unexpected recursive calls.

### 3. Rate Limiting and DoS Prevention
- [ ] Frontend API calls and RPC queries are throttled to prevent spamming the provider.
- [ ] Contract loops are bounded to prevent "Out of Gas" errors that could lock the contract.
- [ ] Ledger scanning windows (like the analytics indexer) are reasonably sized (e.g., 7 days) to prevent RPC timeouts.

### 4. Environment Variable Management
- [ ] Sensitive keys (like Sentry DSNs or private RPC endpoints) are stored in `.env` files and never committed to version control.
- [ ] Production network passphrases and contract IDs are correctly mapped for the Mainnet/Testnet environment.
- [ ] `.env.example` is provided with dummy values to guide developers without exposing secrets.

## Reporting a Vulnerability

We take the security of this project seriously. If you discover a security vulnerability, please do NOT open a public issue. Instead, follow these steps:

1.  **Email Us**: Send a detailed report to [security@stellar-vaults.com](mailto:security@stellar-vaults.com).
2.  **Details to Include**:
    - Description of the vulnerability.
    - Steps to reproduce the issue.
    - Potential impact (e.g., asset loss, data leakage).
3.  **Timeline**: We will acknowledge your report within 24 hours and provide a fix or mitigation plan within 72 hours.
4.  **Responsible Disclosure**: We request that you do not disclose the vulnerability until we have had a chance to remediate it.

Thank you for helping us keep the Stellar ecosystem safe!
