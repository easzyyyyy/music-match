if (process.env.NODE_ENV !== 'test') {
    const admin = require('firebase-admin');
    const fs = require('fs');
    const path = require('path');

    let serviceAccount;

    // Try to read from file first (for local development)
    const serviceAccountPath = path.resolve(
        __dirname,
        'firebase-service-account.json'
    );

    if (fs.existsSync(serviceAccountPath)) {
        // File exists (local development)
        serviceAccount = require('@/config/firebase-service-account.json');
    } else if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
        // Read from environment variable (production/Railway)
        try {
            serviceAccount = JSON.parse(
                process.env.FIREBASE_SERVICE_ACCOUNT_JSON
            );
        } catch (error) {
            throw new Error(
                `Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON: ${error.message}`
            );
        }
    } else {
        throw new Error(
            'Firebase service account not found. ' +
                'Please provide either firebase-service-account.json file ' +
                'or FIREBASE_SERVICE_ACCOUNT_JSON environment variable.'
        );
    }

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
