import React, { useState } from 'react';
import { Menu, X, Rocket, Wallet } from 'lucide-react';

const Navbar = ({ address, onConnect }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card mx-4 my-4 px-6 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-brand-primary rounded-lg">
            <Rocket className="w-6 h-6 text-black" />
          </div>
          <span className="text-xl font-bold tracking-tight">StellarStaking</span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-8">
          <a href="#" className="hover:text-brand-primary transition-colors">Dashboard</a>
          <a href="#" className="hover:text-brand-primary transition-colors">Governance</a>
          <a href="#" className="hover:text-brand-primary transition-colors">Docs</a>
          
          <button 
            onClick={onConnect}
            className="btn-primary flex items-center space-x-2"
          >
            <Wallet className="w-4 h-4" />
            <span>{address ? `${address.slice(0, 4)}...${address.slice(-4)}` : 'Connect Wallet'}</span>
          </button>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden p-2 hover:bg-white/10 rounded-lg transition-all"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden mt-4 pt-4 border-t border-white/10 flex flex-col space-y-4 animate-in fade-in slide-in-from-top-4">
          <a href="#" className="px-4 py-2 hover:bg-white/5 rounded-lg">Dashboard</a>
          <a href="#" className="px-4 py-2 hover:bg-white/5 rounded-lg">Governance</a>
          <a href="#" className="px-4 py-2 hover:bg-white/5 rounded-lg">Docs</a>
          <button 
            onClick={() => { onConnect(); setIsOpen(false); }}
            className="btn-primary w-full flex justify-center items-center space-x-2"
          >
            <Wallet className="w-4 h-4" />
            <span>{address ? `${address.slice(0, 4)}...${address.slice(-4)}` : 'Connect Wallet'}</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
