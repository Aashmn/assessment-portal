import { motion, AnimatePresence } from 'framer-motion';
import { X, Key, ShoppingCart } from 'lucide-react';

export default function AccessKeyModal({ isOpen, onClose, onHasKey, onBuyKey, assessmentTitle }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="modal-content access-key-modal"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>

          <div className="access-key-modal-content">
            <div className="access-key-icon">
              <Key size={32} />
            </div>
            
            <h2>Access Key Required</h2>
            <p>To start the <strong>{assessmentTitle}</strong>, you need an access key.</p>
            <p className="access-key-subtext">Do you have an access key?</p>

            <div className="access-key-buttons">
              <button 
                className="access-key-btn has-key"
                onClick={onHasKey}
              >
                <Key size={18} />
                <span>Yes, I have one</span>
              </button>
              
              <button 
                className="access-key-btn buy-key"
                onClick={onBuyKey}
              >
                <ShoppingCart size={18} />
                <span>No, I need to buy</span>
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
