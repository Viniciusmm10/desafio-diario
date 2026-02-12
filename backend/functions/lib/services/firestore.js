"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.admin = exports.db = void 0;
const firebase_admin_1 = __importDefault(require("firebase-admin"));
exports.admin = firebase_admin_1.default;
if (!firebase_admin_1.default.apps.length) {
    firebase_admin_1.default.initializeApp();
}
const db = firebase_admin_1.default.firestore();
exports.db = db;
/**
 * 🔥 FORÇA Firestore Emulator em DEV
 * (antes de QUALQUER uso do db)
 */
const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST ||
    (process.env.NODE_ENV !== "production" ? "127.0.0.1:8080" : undefined);
const settings = { ignoreUndefinedProperties: true };
if (emulatorHost) {
    console.log(`🔥 Firestore Emulator forced: ${emulatorHost}`);
    settings.host = emulatorHost;
    settings.ssl = false;
}
db.settings(settings);
