import { Linking, Alert } from 'react-native';

export interface UPIPaymentParams {
  pa: string;    // Payee VPA (Virtual Payment Address)
  pn: string;    // Payee Name
  tn: string;    // Transaction Note
  am: string;    // Amount
  cu: string;    // Currency (INR)
  tr?: string;   // Transaction Reference ID (optional)
}

/**
 * Builds a UPI payment deep link
 */
export function buildUPILink(params: UPIPaymentParams): string {
  const baseUrl = 'upi://pay';
  const queryParams = new URLSearchParams();
  
  queryParams.append('pa', params.pa);
  queryParams.append('pn', params.pn);
  queryParams.append('tn', params.tn);
  queryParams.append('am', params.am);
  queryParams.append('cu', params.cu);
  
  if (params.tr) {
    queryParams.append('tr', params.tr);
  }

  return `${baseUrl}?${queryParams.toString()}`;
}

/**
 * Opens a UPI payment app with the given parameters
 */
export async function initiateUPIPayment(params: UPIPaymentParams): Promise<void> {
  const upiLink = buildUPILink(params);
  
  try {
    const canOpen = await Linking.canOpenURL(upiLink);
    
    if (canOpen) {
      await Linking.openURL(upiLink);
    } else {
      // Try alternative UPI apps
      const alternativeApps = [
        'phonepe://pay',
        'paytmmp://pay',
        'gpay://upi',
      ];
      
      let appOpened = false;
      for (const appUrl of alternativeApps) {
        try {
          const canOpenAlt = await Linking.canOpenURL(appUrl);
          if (canOpenAlt) {
            await Linking.openURL(upiLink);
            appOpened = true;
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      if (!appOpened) {
        Alert.alert(
          'UPI App Required',
          'Please install a UPI payment app like PhonePe, Paytm, or Google Pay to make payments.',
          [
            {
              text: 'Install PhonePe',
              onPress: () => {
                Linking.openURL('https://play.google.com/store/apps/details?id=com.phonepe.app');
              },
            },
            {
              text: 'Install Paytm',
              onPress: () => {
                Linking.openURL('https://play.google.com/store/apps/details?id=net.one97.paytm');
              },
            },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
      }
    }
  } catch (error) {
    console.error('Error opening UPI payment:', error);
    Alert.alert('Payment Error', 'Unable to open payment app. Please try again.');
  }
}

/**
 * Generate a transaction reference ID
 */
export function generateTransactionId(): string {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8);
  return `AUTOAID${timestamp}${random}`.toUpperCase();
}