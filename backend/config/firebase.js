const admin = require('firebase-admin');

// Téléchargez votre service account key depuis Firebase Console:
// Project Settings > Service Accounts > Generate New Private Key
const serviceAccount = require('../config/firebase-service-account.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: `https://${serviceAccount.project_id}.firebaseio.com`,
});

const db = admin.firestore();
const auth = admin.auth();

module.exports = { admin, db, auth };
