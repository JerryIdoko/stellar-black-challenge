#![no_std]
use soroban_sdk::{contract, contractimpl, Address, Env, Symbol, symbol_short, vec, IntoVal};

#[contract]
pub struct StakingContract;

#[contractimpl]
impl StakingContract {
    /// Initialize the staking contract.
    /// admin: The administrator address.
    /// staking_token: The address of the token users deposit (e.g., XLM or USDC).
    /// reward_token: The address of the RewardToken contract.
    pub fn initialize(e: Env, admin: Address, staking_token: Address, reward_token: Address) {
        if e.storage().instance().has(&symbol_short!("admin")) {
            panic!("Already initialized");
        }
        e.storage().instance().set(&symbol_short!("admin"), &admin);
        e.storage().instance().set(&symbol_short!("stk_tok"), &staking_token);
        e.storage().instance().set(&symbol_short!("rwd_tok"), &reward_token);
    }

    /// Deposit staking tokens into the contract.
    pub fn deposit(e: Env, user: Address, amount: i128) {
        user.require_auth();

        let staking_token: Address = e.storage().instance().get(&symbol_short!("stk_tok")).expect("Not initialized");
        
        // Use the built-in token client to transfer tokens from user to this contract.
        let token_client = soroban_sdk::token::Client::new(&e, &staking_token);
        token_client.transfer(&user, &e.current_contract_address(), &amount);

        // Update user deposit balance.
        let balance = Self::get_deposit(e.clone(), user.clone());
        e.storage().persistent().set(&user, &(balance + amount));

        // Emit Stake event
        e.events().publish((symbol_short!("staking"), symbol_short!("stake")), (user, amount));
    }

    /// Unstake all deposited tokens, transfer them back, and mint rewards.
    pub fn unstake(e: Env, user: Address) {
        user.require_auth();

        let balance = Self::get_deposit(e.clone(), user.clone());
        if balance <= 0 {
            panic!("No balance to unstake");
        }

        let staking_token: Address = e.storage().instance().get(&symbol_short!("stk_tok")).expect("Not initialized");
        let reward_token: Address = e.storage().instance().get(&symbol_short!("rwd_tok")).expect("Not initialized");

        // 1. Return the staked tokens.
        let token_client = soroban_sdk::token::Client::new(&e, &staking_token);
        token_client.transfer(&e.current_contract_address(), &user, &balance);

        // 2. Calculate reward (constant 10% for this example).
        let reward = balance / 10;
        
        // 3. Inter-contract call to RewardToken to mint reward tokens to the user.
        // This requires this StakingContract to be the 'admin' of the RewardToken.
        e.invoke_contract::<()>(
            &reward_token,
            &Symbol::new(&e, "mint"),
            vec![&e, user.into_val(&e), reward.into_val(&e)],
        );

        // 4. Clear the user's deposit record.
        e.storage().persistent().remove(&user);

        // Emit Unstake event
        e.events().publish((symbol_short!("staking"), symbol_short!("unstake")), (user, balance));
    }

    /// Get the current deposited balance of a user.
    pub fn get_deposit(e: Env, user: Address) -> i128 {
        e.storage().persistent().get(&user).unwrap_or(0)
    }
}
