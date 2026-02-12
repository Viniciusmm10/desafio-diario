
import * as admin from 'firebase-admin';

// Inicializa o app apenas se ainda não houver apps inicializados
if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

// Configurações do Firestore (opcional)
db.settings({ ignoreUndefinedProperties: true });

export { db, admin };
