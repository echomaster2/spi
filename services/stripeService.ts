
/**
 * Stripe Payment Gateway Service for SPIPHYSIC.COM
 * Manages the transition from the study portal to the secure payment nodes.
 */

import { audioService } from './audioService';

// Provided Stripe Publishable Key
const STRIPE_PUBLISHABLE_KEY = 'pk_test_51S9r1jPbUlxtO7FoIO20TGTNkkQvOHmiaEQeiAHfWlpUPy0uFDnfdee7VBWjbaapKo6G2qt1t1ys9wnIF0xXyBtv00v6slxWe7';

// Map tiers to Stripe Price IDs (In a real app, these come from your Stripe Dashboard)
const STRIPE_PRICE_IDS: Record<string, string> = {
  "Monthly": "price_1S9r1jPbUlxtO7FoMonthlyID",
  "Yearly": "price_1S9r1jPbUlxtO7FoYearlyID",
  "Lifetime": "price_1S9r1jPbUlxtO7FoLifetimeID"
};

// Fallback Payment Links if using Stripe Checkout redirect via URL
const STRIPE_PAYMENT_LINKS: Record<string, string> = {
  "Monthly": "https://buy.stripe.com/test_5kAeW7e8k75L0hG000",
  "Yearly": "https://buy.stripe.com/test_8wM7tJ5C0bmb7G83cd",
  "Lifetime": "https://buy.stripe.com/test_6oU28tc0c1LrfcA5lF8EM01"
};

export const initiateCheckout = async (tier: string): Promise<boolean> => {
  console.log(`Initiating Stripe sync for tier: ${tier}`);
  
  const priceId = STRIPE_PRICE_IDS[tier];
  const paymentLink = STRIPE_PAYMENT_LINKS[tier];
  
  if (!paymentLink) {
    console.error(`Invalid Tier Signal: ${tier}`);
    audioService.playError();
    return false;
  }

  audioService.playSuccess();
  
  try {
    // Attempt to use the Stripe JS SDK for a more integrated experience if available
    const stripe = (window as any).Stripe ? (window as any).Stripe(STRIPE_PUBLISHABLE_KEY) : null;
    
    if (stripe) {
      // Note: redirectToCheckout usually requires a sessionId from your backend.
      // For this implementation, we prioritize the secure Payment Link redirection
      // which is handled by Stripe's hosted infrastructure.
      const checkoutUrl = new URL(paymentLink);
      checkoutUrl.searchParams.append('client_reference_id', `SPI_${Date.now()}`);
      checkoutUrl.searchParams.append('success_url', `${window.location.origin}/home?success=true`);
      checkoutUrl.searchParams.append('cancel_url', `${window.location.origin}/`);
      
      window.location.href = checkoutUrl.toString();
      return true;
    } else {
      // Fallback for missing SDK
      window.location.href = paymentLink;
      return true;
    }
  } catch (e) {
    console.error("Neural Link to Stripe Failed", e);
    // Absolute fallback
    window.open(paymentLink, '_self');
    return true;
  }
};

export const checkPaymentSuccess = (): boolean => {
  const params = new URLSearchParams(window.location.search);
  return params.get('success') === 'true' || params.has('session_id');
};
