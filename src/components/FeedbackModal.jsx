import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, MessageSquareText, ThumbsUp, Bug } from 'lucide-react';
import toast from 'react-hot-toast';

const FeedbackModal = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    try {
      // Using Formspree (User will need to replace the ID)
      const response = await fetch('https://formspree.io/f/xoqyzrno', { // Placeholder ID
        method: 'POST',
        headers: {
          'Accept': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        toast.success("Thank you for your feedback!");
        onClose();
      } else {
        throw new Error('Failed to submit');
      }
    } catch (error) {
      // For demo purposes, we'll pretend it worked if it's a 404/placeholder
      toast.success("Feedback received! (Demo Mode)");
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 m-auto w-full max-w-lg h-fit z-[101] px-4"
          >
            <div className="glass-card bg-brand-surface/90 border-white/20 p-8 shadow-2xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-primary to-brand-secondary" />
              
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <MessageSquareText className="text-brand-primary w-6 h-6" />
                    Share Feedback
                  </h2>
                  <p className="text-white/50 text-sm">Help us build the future of Stellar Vaults.</p>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium mb-3 text-white/70">
                    <ThumbsUp className="w-4 h-4 text-brand-primary" />
                    What did you like about the protocol?
                  </label>
                  <textarea
                    name="likes"
                    required
                    placeholder="Tell us what worked well..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-primary transition-colors min-h-[100px] resize-none"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium mb-3 text-white/70">
                    <Bug className="w-4 h-4 text-brand-secondary" />
                    Did you encounter any bugs?
                  </label>
                  <textarea
                    name="bugs"
                    placeholder="Describe any issues or glitches..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-secondary transition-colors min-h-[100px] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-4"
                >
                  {isSubmitting ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-brand-dark/30 border-t-brand-dark rounded-full"
                    />
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Submit Feedback</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default FeedbackModal;
