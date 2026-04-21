import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Lock, Globe, ArrowRight } from 'lucide-react';

const LandingPage = ({ onConnect }) => {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-20">
      {/* Hero Content */}
      <div className="container mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="px-4 py-2 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-sm font-bold tracking-widest uppercase mb-8 inline-block">
            Production Ready MVP
          </span>
          
          <h1 className="text-5xl md:text-8xl font-bold mb-8 tracking-tighter leading-tight font-display">
            Secure, multi-sig <br />
            <span className="text-gradient">organization vaults</span> <br />
            on Stellar.
          </h1>
          
          <p className="text-xl md:text-2xl text-white/60 max-w-3xl mx-auto mb-12 leading-relaxed">
            Protect your institutional assets with advanced multi-sig governance and yield-generating vaults, built exclusively for the Soroban smart contract platform.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <button 
              onClick={onConnect}
              className="btn-primary flex items-center gap-3 w-full sm:w-auto"
            >
              <span>Connect Wallet to Get Started</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button className="btn-secondary w-full sm:w-auto">
              View Documentation
            </button>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {[
            { icon: Shield, title: 'Institutional Security', desc: 'Hardware-grade multi-signature controls for ultimate peace of mind.' },
            { icon: Zap, title: 'Instant Yield', desc: 'Put your capital to work automatically with Soroban-native staking protocols.' },
            { icon: Lock, title: 'Full Custody', desc: 'Your keys, your vaults. Non-custodial architecture that never compromises.' }
          ].map((feature, i) => (
            <div key={i} className="glass-card p-8 text-left">
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
                <feature.icon className="w-6 h-6 text-brand-secondary" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-white/50 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Background Orbs */}
      <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-brand-primary/5 blur-[120px] rounded-full -z-10 animate-float" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-brand-accent/5 blur-[120px] rounded-full -z-10" style={{ animationDelay: '2s' }} />
    </div>
  );
};

export default LandingPage;
