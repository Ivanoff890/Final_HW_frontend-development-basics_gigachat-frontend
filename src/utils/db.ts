import { openDB } from 'idb';
import { Chat } from '../types/chat';

const DB_NAME = 'gigachat_db';
const DB_VERSION = 1;
const STORE_NAME = 'chats';

let dbInstance: any = null;

const initDB = async () => {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db: any) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt');
      }
    },
  });

  return dbInstance;
};

export const saveChatsToDB = async (chats: Chat[]) => {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);

  await store.clear();

  for (const chat of chats) {
    await store.put(chat);
  }

  await tx.done;
};

export const loadChatsFromDB = async (): Promise<Chat[]> => {
  const db = await initDB();
  const chats = await db.getAll(STORE_NAME);
  return chats.sort((a: Chat, b: Chat) => b.createdAt - a.createdAt);
};

export const deleteChatFromDB = async (chatId: string) => {
  const db = await initDB();
  await db.delete(STORE_NAME, chatId);
};

export const updateChatInDB = async (chat: Chat) => {
  const db = await initDB();
  await db.put(STORE_NAME, chat);
};