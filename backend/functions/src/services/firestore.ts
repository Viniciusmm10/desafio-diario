import admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

/**
 * 🔥 FORÇA Firestore Emulator em DEV
 * (antes de QUALQUER uso do db)
 */
const emulatorHost =
  process.env.FIRESTORE_EMULATOR_HOST ||
  (process.env.NODE_ENV !== "production" ? "127.0.0.1:8080" : undefined);

const settings = { ignoreUndefinedProperties: true } as FirebaseFirestore.Settings;

if (emulatorHost) {
  console.log(`🔥 Firestore Emulator forced: ${emulatorHost}`);
  settings.host = emulatorHost;
  settings.ssl = false;
}

db.settings(settings);

export { db, admin };
