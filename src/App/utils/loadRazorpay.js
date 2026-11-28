let razorpayPromise = null;

export const loadRazorpay = () => {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.Razorpay) return Promise.resolve(window.Razorpay);

  if (!razorpayPromise) {
    razorpayPromise = new Promise((resolve) => {
      const existingScript = document.querySelector('script[src*="checkout.razorpay.com"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(window.Razorpay));
        existingScript.addEventListener('error', () => resolve(null));
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(window.Razorpay);
      script.onerror = () => {
        console.warn('Failed to load Razorpay SDK');
        resolve(null);
      };
      document.body.appendChild(script);
    });
  }

  return razorpayPromise;
};
