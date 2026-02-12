
import * as functions from 'firebase-functions';
import app from './app';

// Exporta o app Express como uma Cloud Function HTTP chamada 'api'
// URL Base: https://us-central1-<project-id>.cloudfunctions.net/api
export const api = functions.https.onRequest(app);
