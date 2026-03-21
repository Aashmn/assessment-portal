import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, FileText, Users, Building, CreditCard, CheckCircle, Loader } from 'lucide-react';
import { initiatePayment } from '../../services/razorpay';

export default function TestDetailsModal({ isOpen, onClose, assessment, onPaymentSuccess }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);

  if (!isOpen || !assessment) return null;

  const handleBuyClick = async () => {
    setIsProcessing(true);
    setPaymentStatus(null);

    try {
      const result = await initiatePayment({
        amount: assessment.price || 0,
        assessmentId: assessment.id,
        assessmentTitle: assessment.title,
        userEmail: 'user@example.com'
      });

      if (result.success) {
        setPaymentStatus('success');
        setTimeout(() => {
          onPaymentSuccess?.();
        }, 1500);
      } else {
        setPaymentStatus('failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentStatus('failed');
    } finally {
      setIsProcessing(false);
    }
  };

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
          className="modal-content test-details-modal"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>

          {paymentStatus === 'success' ? (
            <div className="payment-success">
              <div className="success-icon">
                <CheckCircle size={48} />
              </div>
              <h2>Payment Successful!</h2>
              <p>Redirecting to access key page...</p>
            </div>
          ) : (
            <>
              <div className="test-details-header">
                {assessment.brandLogo && (
                  <img src={assessment.brandLogo} alt="" className="test-details-logo" />
                )}
                <h2>{assessment.title}</h2>
              </div>

              <div className="test-details-description">
                <p>{assessment.fullDescription || assessment.description}</p>
              </div>

              <div className="test-details-specs">
                <div className="spec-item">
                  <Clock size={20} />
                  <div>
                    <span className="spec-label">Duration</span>
                    <span className="spec-value">{assessment.avgTime}</span>
                  </div>
                </div>

                <div className="spec-item">
                  <FileText size={20} />
                  <div>
                    <span className="spec-label">Questions</span>
                    <span className="spec-value">{assessment.questions}</span>
                  </div>
                </div>

                <div className="spec-item">
                  <Building size={20} />
                  <div>
                    <span className="spec-label">Provider</span>
                    <span className="spec-value">{assessment.provider || 'SEAL'}</span>
                  </div>
                </div>

                <div className="spec-item">
                  <Users size={20} />
                  <div>
                    <span className="spec-label">Attempts</span>
                    <span className="spec-value">{assessment.totalAttempts || '10,000+'}+</span>
                  </div>
                </div>
              </div>

              <div className="test-details-pricing">
                <div className="price-tag">
                  <span className="price-label">Price</span>
                  <span className="price-value">
                    {assessment.price === 0 ? 'FREE (Demo)' : `₹${assessment.price || 999}`}
                  </span>
                </div>
              </div>

              {paymentStatus === 'failed' && (
                <div className="payment-error">
                  <p>Payment failed. Please try again.</p>
                </div>
              )}

              <div className="test-details-actions">
                <button className="cancel-btn" onClick={onClose}>
                  Cancel
                </button>
                <button 
                  className="buy-btn"
                  onClick={handleBuyClick}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader size={18} className="spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard size={18} />
                      <span>Buy Test Code</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
