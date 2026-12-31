/**
 * Secure Administrator Provisioning Script
 * Usage:
 *   Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY in environment,
 *   then run:
 *     node firebase/scripts/provision-admin.mjs admin@yourdomain.com
 */
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const targetEmail = process.argv[2];
if (!targetEmail) {
  console.error("Usage: node provision-admin.mjs <admin-email>");
  process.exit(1);
}

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey) {
  console.error("Missing Firebase Admin credentials in environment variables.");
  process.exit(1);
}

initializeApp({
  credential: cert({ projectId, clientEmail, privateKey }),
});

const auth = getAuth();

async function run() {
  const user = await auth.getUserByEmail(targetEmail);
  await auth.setCustomUserClaims(user.uid, { admin: true });
  console.log(`Successfully provisioned admin custom claim for ${targetEmail} (${user.uid}).`);
}

run().catch((err) => {
  console.error("Failed to provision admin:", err);
  process.exit(1);
});
