import { db } from '../firebase/config';
import { collection, addDoc, setDoc, doc, getDocs, query, where } from 'firebase/firestore';

export async function addOrUpdateMechanic(mechanic: any) {
  // mechanic: { id, name, phone, skills, verified }
  const ref = doc(db, 'mechanics', mechanic.id);
  await setDoc(ref, mechanic, { merge: true });
}

export async function getVerifiedMechanics() {
  const mechanicsRef = collection(db, 'mechanics');
  const q = query(mechanicsRef, where('verified', '==', true));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data());
}

export async function createJob(job: any) {
  // job: { userId, location, mechanicId, status }
  const jobsRef = collection(db, 'jobs');
  const docRef = await addDoc(jobsRef, job);
  return docRef.id;
}

// TODO: Add verification and admin approval logic for mechanics
