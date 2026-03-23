// Razorpay Payment Service
// Using test mode for demo purposes

const RAZORPAY_TEST_KEY = 'rzp_test_demo123456789';

// Load Razorpay script dynamically
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const initiatePayment = async ({ amount, assessmentId, assessmentTitle, userEmail }) => {
  // For demo purposes, simulate a successful payment without actual Razorpay integration
  // This avoids the need for a real Razorpay account
  
  return new Promise((resolve) => {
    // Simulate payment processing delay
    setTimeout(() => {
      // Show a simple confirmation dialog for demo
      const confirmed = window.confirm(
        `Demo Payment\n\n` +
        `Assessment: ${assessmentTitle}\n` +
        `Amount: ${amount === 0 ? 'FREE' : `₹${amount}`}\n\n` +
        `Click OK to simulate successful payment.`
      );

      if (confirmed) {
        resolve({
          success: true,
          paymentId: `demo_pay_${Date.now()}`,
          orderId: `demo_order_${assessmentId}_${Date.now()}`
        });
      } else {
        resolve({
          success: false,
          error: 'Payment cancelled'
        });
      }
    }, 500);
  });
};

// Real Razorpay integration (for future use when you have actual credentials)
export const initiateRealPayment = async ({ amount, assessmentId, assessmentTitle, userEmail }) => {
  const scriptLoaded = await loadRazorpayScript();
  
  if (!scriptLoaded) {
    return { success: false, error: 'Failed to load payment gateway' };
  }

  return new Promise((resolve) => {
    const options = {
      key: RAZORPAY_TEST_KEY,
      amount: amount * 100, // Razorpay expects amount in paise
      currency: 'INR',
      name: 'SEAL Assessments',
      description: `Access Code for ${assessmentTitle}`,
      image: 'https://skopeindia.com/wp-content/uploads/2025/11/cropped-seal1-2.png',
      prefill: {
        email: userEmail
      },
      theme: {
        color: '#ca1a21'
      },
      handler: function(response) {
        resolve({
          success: true,
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id
        });
      },
      modal: {
        ondismiss: function() {
          resolve({
            success: false,
            error: 'Payment cancelled'
          });
        }
      }
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  });
};
