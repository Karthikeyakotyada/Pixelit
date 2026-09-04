import { EVENT_DETAILS } from './eventService';

/**
 * Generate a standard UPI payment URI for QR generation or deep link
 */
export function generateUpiUri(amount, txnNote = "Pixelit2026_Registration") {
  const upiId = EVENT_DETAILS.upiId;
  const payeeName = encodeURIComponent(EVENT_DETAILS.accountHolder);
  const note = encodeURIComponent(txnNote);
  return `upi://pay?pa=${upiId}&pn=${payeeName}&am=${amount}&cu=INR&tn=${note}`;
}

/**
 * Validates UTR / Transaction ID (typically 12 alphanumeric/digits)
 */
export function validateTransactionId(txnId) {
  if (!txnId) return { valid: false, message: "Transaction ID is required." };
  const trimmed = txnId.trim();
  if (trimmed.length < 8) {
    return { valid: false, message: "Transaction ID / UTR must be at least 8 characters long." };
  }
  return { valid: true, message: "Valid Transaction ID format." };
}

/**
 * Converts a File object into a base64 Data URL string
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Simulates gateway payment processing
 */
export async function simulatePaymentVerification(delayMs = 1200) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        referenceId: `REF-${Math.floor(100000000000 + Math.random() * 900000000000)}`,
        timestamp: new Date().toISOString(),
      });
    }, delayMs);
  });
}
