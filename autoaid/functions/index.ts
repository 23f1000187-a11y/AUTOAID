const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

function haversine(lat1, lon1, lat2, lon2) {
  const toRad = (x) => (x * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

exports.assignMechanicToJob = functions.firestore
  .document('jobs/{jobId}')
  .onCreate(async (snap, context) => {
    const job = snap.data();
    const { location } = job;
    const mechanicsSnap = await admin.firestore()
      .collection('mechanics')
      .where('verified', '==', true)
      .get();
    let nearest = null;
    let minDist = Infinity;
    mechanicsSnap.forEach(doc => {
      const m = doc.data();
      if (m.latitude && m.longitude) {
        const dist = haversine(location.latitude, location.longitude, m.latitude, m.longitude);
        if (dist < minDist) {
          minDist = dist;
          nearest = doc.id;
        }
      }
    });
    if (nearest) {
      await snap.ref.update({ mechanicId: nearest, status: 'assigned' });
    } else {
      await snap.ref.update({ status: 'no_mechanic_found' });
    }
  });
