import { httpsCallable } from "firebase/functions";
import { functions } from "../config/firebase.js";

const createOrder = httpsCallable(functions, "createRazorpayOrder");
const verifyPayment = httpsCallable(functions, "verifyRazorpayPayment");

export function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error("Unable to load Razorpay checkout."));
    document.body.appendChild(script);
  });
}

export async function startPremiumCheckout({ planId, user, onSuccess }) {
  await loadRazorpayScript();
  const response = await createOrder({ planId });
  const { orderId, amount, currency, planName } = response.data;
  const key = import.meta.env.VITE_RAZORPAY_KEY_ID;

  if (!key) {
    throw new Error("Razorpay key id is missing from VITE_RAZORPAY_KEY_ID.");
  }

  const checkout = new window.Razorpay({
    key,
    amount,
    currency,
    name: "EduVault",
    description: planName,
    order_id: orderId,
    prefill: {
      name: user.displayName || "",
      email: user.email || ""
    },
    theme: {
      color: "#0f766e"
    },
    handler: async (payment) => {
      await verifyPayment({
        orderId: payment.razorpay_order_id,
        paymentId: payment.razorpay_payment_id,
        signature: payment.razorpay_signature
      });
      onSuccess?.();
    }
  });

  checkout.open();
}

