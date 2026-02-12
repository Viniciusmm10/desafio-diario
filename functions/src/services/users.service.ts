
import { db, admin } from './firestore';
import { User, CreateUserDTO } from '../models/user.model';

const collection = db.collection('users');

export const getOrCreateUser = async (data: CreateUserDTO): Promise<User> => {
  const docRef = collection.doc(data.user_id);
  const doc = await docRef.get();

  if (doc.exists) {
    // Atualiza último login
    await docRef.update({ last_login: admin.firestore.FieldValue.serverTimestamp() });
    return doc.data() as User;
  }

  // Cria novo usuário
  const newUser: User = {
    user_id: data.user_id,
    display_name: data.display_name || `Jogador_${data.user_id.slice(0, 4)}`,
    country: data.country || 'BR',
    total_xp: 0,
    current_streak: 0,
    last_played_at: null,
    created_at: admin.firestore.Timestamp.now(),
    last_login: admin.firestore.Timestamp.now()
  };

  await docRef.set(newUser);
  return newUser;
};

export const getUserById = async (userId: string): Promise<User | null> => {
  const doc = await collection.doc(userId).get();
  return doc.exists ? (doc.data() as User) : null;
};
