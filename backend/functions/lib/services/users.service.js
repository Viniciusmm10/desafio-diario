"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserById = exports.getOrCreateUser = void 0;
const firestore_1 = require("./firestore");
const collection = firestore_1.db.collection('users');
const getOrCreateUser = async (data) => {
    const docRef = collection.doc(data.user_id);
    const doc = await docRef.get();
    if (doc.exists) {
        // Atualiza último login
        await docRef.update({ last_login: firestore_1.admin.firestore.FieldValue.serverTimestamp() });
        return doc.data();
    }
    // Cria novo usuário
    const newUser = {
        user_id: data.user_id,
        display_name: data.display_name || `Jogador_${data.user_id.slice(0, 4)}`,
        country: data.country || 'BR',
        total_xp: 0,
        current_streak: 0,
        last_played_at: null,
        created_at: firestore_1.admin.firestore.Timestamp.now(),
        last_login: firestore_1.admin.firestore.Timestamp.now()
    };
    await docRef.set(newUser);
    return newUser;
};
exports.getOrCreateUser = getOrCreateUser;
const getUserById = async (userId) => {
    const doc = await collection.doc(userId).get();
    return doc.exists ? doc.data() : null;
};
exports.getUserById = getUserById;
