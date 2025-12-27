if (process.env.NODE_ENV !== 'test') {
    const admin = require('firebase-admin');
    const serviceAccount = require('@/config/firebase-service-account.json');

    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: `https://${serviceAccount.project_id}.firebaseio.com`,
    });

    const db = admin.firestore();
    const auth = admin.auth();

    module.exports = { admin, db, auth };
} else {
    // TODO: Mock Firebase services for testing
    module.exports = {
        admin: null,
        db: null,
        auth: null,
    };
}
