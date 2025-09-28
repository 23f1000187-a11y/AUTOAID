import { Linking } from 'react-native';

export interface UPIParams {
  pa: string; // VPA
  pn: string; // Payee name
  tn: string; // Transaction note
  am: string; // Amount
  cu: string; // Currency
}

export function buildUPILink(params: UPIParams): string {
  const { pa, pn, tn, am, cu } = params;
  return `upi://pay?pa=${encodeURIComponent(pa)}&pn=${encodeURIComponent(pn)}&tn=${encodeURIComponent(tn)}&am=${encodeURIComponent(am)}&cu=${encodeURIComponent(cu)}`;
}

export async function openUPIApp(upiLink: string) {
  try {
    const supported = await Linking.canOpenURL(upiLink);
    if (supported) {
      await Linking.openURL(upiLink);
    } else {
      throw new Error('No UPI app found');
    }
  } catch (e) {
    // For MVP, just alert
    alert('Unable to open UPI app. Please install PhonePe, Paytm, or GPay.');
  }
}
