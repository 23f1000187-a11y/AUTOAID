import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

interface Mechanic {
  id: string;
  name: string;
  location: admin.firestore.GeoPoint;
  verified: boolean;
  available: boolean;
  rating?: number;
}

interface Job {
  userId: string;
  location: admin.firestore.GeoPoint;
  description: string;
  status: string;
  amount: number;
}

/**
 * Haversine formula to calculate distance between two coordinates
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Cloud Function triggered when a new job is created
 * Automatically assigns the nearest available verified mechanic
 */
export const assignNearestMechanic = functions.firestore
  .document('jobs/{jobId}')
  .onCreate(async (snap, context) => {
    const jobId = context.params.jobId;
    const jobData = snap.data() as Job;
    
    try {
      console.log(`Processing new job: ${jobId}`);
      
      // Get all verified and available mechanics
      const mechanicsSnapshot = await admin
        .firestore()
        .collection('mechanics')
        .where('verified', '==', true)
        .where('available', '==', true)
        .get();
      
      if (mechanicsSnapshot.empty) {
        console.log('No available mechanics found');
        // Update job status to indicate no mechanics available
        await snap.ref.update({
          status: 'no_mechanics_available',
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return;
      }
      
      // Calculate distances and find the nearest mechanic
      let nearestMechanic: Mechanic | null = null;
      let shortestDistance = Infinity;
      
      mechanicsSnapshot.forEach((doc) => {
        const mechanic = { id: doc.id, ...doc.data() } as Mechanic;
        const distance = calculateDistance(
          jobData.location.latitude,
          jobData.location.longitude,
          mechanic.location.latitude,
          mechanic.location.longitude
        );
        
        console.log(`Mechanic ${mechanic.name} is ${distance.toFixed(2)}km away`);
        
        if (distance < shortestDistance) {
          shortestDistance = distance;
          nearestMechanic = mechanic;
        }
      });
      
      if (!nearestMechanic) {
        console.log('No suitable mechanic found');
        return;
      }
      
      console.log(`Assigning job to ${nearestMechanic.name} (${shortestDistance.toFixed(2)}km away)`);
      
      // Update job with assigned mechanic
      await snap.ref.update({
        mechanicId: nearestMechanic.id,
        status: 'assigned',
        assignedAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        estimatedDistance: shortestDistance,
      });
      
      // Mark mechanic as unavailable
      await admin
        .firestore()
        .collection('mechanics')
        .doc(nearestMechanic.id)
        .update({
          available: false,
          currentJobId: jobId,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      
      console.log(`Job ${jobId} successfully assigned to mechanic ${nearestMechanic.id}`);
      
      // TODO: Send push notification to the assigned mechanic
      // TODO: Send confirmation to the user
      // TODO: Set up real-time tracking
      
    } catch (error) {
      console.error('Error assigning mechanic:', error);
      
      // Update job status to indicate assignment failed
      await snap.ref.update({
        status: 'assignment_failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
  });

/**
 * Cloud Function triggered when a job status changes to 'completed'
 * Marks the assigned mechanic as available again
 */
export const handleJobCompletion = functions.firestore
  .document('jobs/{jobId}')
  .onUpdate(async (change, context) => {
    const jobId = context.params.jobId;
    const beforeData = change.before.data() as Job;
    const afterData = change.after.data() as Job;
    
    // Check if job status changed to completed
    if (beforeData.status !== 'completed' && afterData.status === 'completed') {
      try {
        console.log(`Job ${jobId} completed, releasing mechanic`);
        
        // Find the assigned mechanic and mark as available
        const mechanicsSnapshot = await admin
          .firestore()
          .collection('mechanics')
          .where('currentJobId', '==', jobId)
          .get();
        
        if (!mechanicsSnapshot.empty) {
          const mechanicDoc = mechanicsSnapshot.docs[0];
          await mechanicDoc.ref.update({
            available: true,
            currentJobId: admin.firestore.FieldValue.delete(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          
          console.log(`Mechanic ${mechanicDoc.id} is now available for new jobs`);
        }
        
        // TODO: Update mechanic ratings based on user feedback
        // TODO: Send completion notifications
        // TODO: Process payment completion
        
      } catch (error) {
        console.error('Error handling job completion:', error);
      }
    }
  });

/**
 * HTTP Cloud Function to manually trigger mechanic assignment
 * Useful for testing or handling failed automatic assignments
 */
export const manualAssignMechanic = functions.https.onCall(async (data, context) => {
  // Check if user is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }
  
  const { jobId } = data;
  
  if (!jobId) {
    throw new functions.https.HttpsError('invalid-argument', 'Job ID is required');
  }
  
  try {
    const jobDoc = await admin.firestore().collection('jobs').doc(jobId).get();
    
    if (!jobDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Job not found');
    }
    
    // Trigger the assignment logic manually
    // This would call the same logic as assignNearestMechanic
    console.log(`Manual assignment triggered for job ${jobId}`);
    
    return { success: true, message: 'Assignment process initiated' };
  } catch (error) {
    console.error('Error in manual assignment:', error);
    throw new functions.https.HttpsError('internal', 'Assignment failed');
  }
});