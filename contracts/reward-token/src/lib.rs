#![no_std]
use soroban_sdk::{contract, contractimpl, Address, Env, String, Symbol};

#[contract]
pub struct RewardToken;

#[contractimpl]
impl RewardToken {
    /// Initialize the contract with an admin and token metadata.
    pub fn initialize(e: Env, admin: Address, name: String, symbol: String) {
        if e.storage().instance().has(&Symbol::new(&e, "admin")) {
            panic!("Already initialized");
        }
        e.storage().instance().set(&Symbol::new(&e, "admin"), &admin);
        e.storage().instance().set(&Symbol::new(&e, "name"), &name);
        e.storage().instance().set(&Symbol::new(&e, "symbol"), &symbol);
        e.storage().instance().set(&Symbol::new(&e, "decimals"), &7u32);
    }

    /// Mint new tokens. Only the admin can call this.
    pub fn mint(e: Env, to: Address, amount: i128) {
        let admin: Address = e.storage().instance().get(&Symbol::new(&e, "admin")).expect("Not initialized");
        admin.require_auth();

        let balance = Self::balance(e.clone(), to.clone());
        e.storage().persistent().set(&to, &(balance + amount));
    }

    /// Transfer tokens from the caller to another address.
    pub fn transfer(e: Env, from: Address, to: Address, amount: i128) {
        from.require_auth();

        let balance_from = Self::balance(e.clone(), from.clone());
        let balance_to = Self::balance(e.clone(), to.clone());

        if balance_from < amount {
            panic!("Insufficient balance");
        }

        e.storage().persistent().set(&from, &(balance_from - amount));
        e.storage().persistent().set(&to, &(balance_to + amount));
    }

    /// Get the balance of an address.
    pub fn balance(e: Env, id: Address) -> i128 {
        e.storage().persistent().get(&id).unwrap_or(0)
    }
}
