import { firebaseClientConfig } from '@/constants/firebaseClientConfig';
import { requestBackend } from '@/lib/api/adapter';
import { initializeApp, FirebaseApp } from 'firebase/app';
import {
    getAuth,
    signInWithCustomToken,
    User as FirebaseUser,
} from 'firebase/auth';
import {
    getFirestore,
    collection,
    query,
    orderBy,
    onSnapshot,
    addDoc,
    serverTimestamp,
    doc,
    onSnapshot as onDocSnapshot,
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';

let app: FirebaseApp | null = null;

function initFirebaseApp() {
    if (!app) {
        app = initializeApp(firebaseClientConfig as any);
    }
    return app;
}

export async function ensureFirebaseAuth(): Promise<FirebaseUser> {
    initFirebaseApp();
    const auth = getAuth();
    if (auth.currentUser) return auth.currentUser;

    // Request a Firebase custom token from the backend
    const res: any = await requestBackend('/api/firebase/custom-token', {
        method: 'POST',
    });

    if (!res || !res.firebaseToken) {
        throw new Error('Failed to get Firebase token from backend');
    }

    await signInWithCustomToken(auth, res.firebaseToken);
    if (!auth.currentUser) throw new Error('Firebase auth failed');
    return auth.currentUser;
}

export function subscribeToMessages(
    chatId: string,
    onMessages: (messages: any[]) => void
) {
    initFirebaseApp();
    const db = getFirestore();
    const messagesQuery = query(
        collection(db, 'chats', chatId, 'messages'),
        orderBy('createdAt', 'asc')
    );

    const unsub = onSnapshot(messagesQuery, (snapshot) => {
        const msgs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        onMessages(msgs as any[]);
    });

    return unsub;
}

export function subscribeToChatMetadata(
    chatId: string,
    onUpdate: (data: any) => void
) {
    initFirebaseApp();
    const db = getFirestore();
    const chatDoc = doc(db, 'chats', chatId);

    const unsub = onDocSnapshot(chatDoc, (snapshot) => {
        if (snapshot.exists()) {
            onUpdate(snapshot.data());
        }
    });

    return unsub;
}

export async function sendMessage(chatId: string, text: string) {
    initFirebaseApp();
    const auth = getAuth();
    if (!auth.currentUser) {
        await ensureFirebaseAuth();
    }

    const db = getFirestore();
    const senderId = getAuth().currentUser?.uid;
    if (!senderId) throw new Error('Not authenticated');

    // Add message
    await addDoc(collection(db, 'chats', chatId, 'messages'), {
        content: text,
        senderId,
        createdAt: serverTimestamp(),
    });
}

export async function markMessagesAsRead(chatId: string) {
    const functions = functionsFor();
    try {
        const markFn = httpsCallable(functions, 'markMessagesAsRead');
        await markFn({ chatId });
    } catch (err) {
        // Non-fatal: log for debugging
        console.error('markMessagesAsRead failed', err);
    }
}

// Helper to get Functions instance for the configured region.
export function functionsFor(region = 'europe-west1') {
    const app = initFirebaseApp();
    return getFunctions(app, region);
}

export function getCurrentFirebaseUid() {
    try {
        return getAuth().currentUser?.uid || null;
    } catch {
        return null;
    }
}
