import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  GeoPoint,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export interface Mechanic {
  id?: string;
  name: string;
  phone: string;
  skills: string[];
  location: GeoPoint;
  verified: boolean;
  rating?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Job {
  id?: string;
  userId: string;
  mechanicId?: string;
  location: GeoPoint;
  description: string;
  status: 'pending' | 'assigned' | 'in-progress' | 'completed' | 'cancelled';
  amount: number;
  paymentStatus: 'pending' | 'completed' | 'failed';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Add or update a mechanic profile
 */
export async function saveMechanic(mechanicData: Omit<Mechanic, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  try {
    const now = Timestamp.now();
    
    const docRef = await addDoc(collection(db, 'mechanics'), {
      ...mechanicData,
      verified: false, // Default to false, admin approval required
      createdAt: now,
      updatedAt: now,
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error saving mechanic:', error);
    throw new Error('Failed to save mechanic profile');
  }
}

/**
 * Update an existing mechanic profile
 */
export async function updateMechanic(mechanicId: string, updates: Partial<Mechanic>): Promise<void> {
  try {
    const mechanicRef = doc(db, 'mechanics', mechanicId);
    await updateDoc(mechanicRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating mechanic:', error);
    throw new Error('Failed to update mechanic profile');
  }
}

/**
 * Get all verified mechanics
 */
export async function getVerifiedMechanics(): Promise<Mechanic[]> {
  try {
    const q = query(
      collection(db, 'mechanics'),
      where('verified', '==', true),
      orderBy('rating', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const mechanics: Mechanic[] = [];
    
    querySnapshot.forEach((doc) => {
      mechanics.push({
        id: doc.id,
        ...doc.data(),
      } as Mechanic);
    });
    
    return mechanics;
  } catch (error) {
    console.error('Error fetching mechanics:', error);
    throw new Error('Failed to fetch mechanics');
  }
}

/**
 * Create a new job request
 */
export async function createJob(jobData: Omit<Job, 'id' | 'createdAt' | 'updatedAt' | 'status'>): Promise<string> {
  try {
    const now = Timestamp.now();
    
    const docRef = await addDoc(collection(db, 'jobs'), {
      ...jobData,
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating job:', error);
    throw new Error('Failed to create job request');
  }
}

/**
 * Update job status
 */
export async function updateJobStatus(
  jobId: string, 
  status: Job['status'], 
  mechanicId?: string
): Promise<void> {
  try {
    const jobRef = doc(db, 'jobs', jobId);
    const updates: Partial<Job> = {
      status,
      updatedAt: Timestamp.now(),
    };
    
    if (mechanicId) {
      updates.mechanicId = mechanicId;
    }
    
    await updateDoc(jobRef, updates);
  } catch (error) {
    console.error('Error updating job status:', error);
    throw new Error('Failed to update job status');
  }
}

/**
 * Update payment status
 */
export async function updatePaymentStatus(jobId: string, paymentStatus: Job['paymentStatus']): Promise<void> {
  try {
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, {
      paymentStatus,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating payment status:', error);
    throw new Error('Failed to update payment status');
  }
}

// TODO: Add functions for:
// - Mechanic verification and admin approval workflow
// - Rating and review system
// - Real-time job tracking
// - Push notifications for job updates
// - Advanced search and filtering
// - Analytics and reporting