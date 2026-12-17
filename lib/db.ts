import { openDB, type IDBPDatabase } from "idb";

export interface Paper {
  id: string;
  title: string;
  fileName: string;
  size: number;
  uploadedAt: string;
  file: Blob;
}

export interface Source {
  id: number;
  pageNumber: number;
  chunkIndex: number;
  content: string;
  similarity: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

export interface Conversation {
  paperId: string;
  messages: Message[];
  updatedAt: string;
}

const DB_NAME = "researchHub-db";
const PAPER_STORE = "papers";
const CONVERSATION_STORE = "conversations";

let dbPromise: Promise<IDBPDatabase> | undefined;

function getDB() {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB is only available in the browser.");
  }

  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 2, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(PAPER_STORE)) {
          db.createObjectStore(PAPER_STORE, {
            keyPath: "id",
          });
        }

        if (!db.objectStoreNames.contains(CONVERSATION_STORE)) {
          db.createObjectStore(CONVERSATION_STORE, {
            keyPath: "paperId",
          });
        }
      },
    });
  }

  return dbPromise;
}

// Papers

export async function savePaper(paper: Paper) {
  const db = await getDB();
  await db.put(PAPER_STORE, paper);
}

export async function getPapers(): Promise<Paper[]> {
  const db = await getDB();
  return db.getAll(PAPER_STORE);
}

export async function deletePaper(id: string) {
  const db = await getDB();
  await db.delete(PAPER_STORE, id);
}

// Conversations

export async function saveConversation(conversation: Conversation) {
  const db = await getDB();
  await db.put(CONVERSATION_STORE, conversation);
}

export async function getConversation(
  paperId: string,
): Promise<Conversation | undefined> {
  const db = await getDB();
  return db.get(CONVERSATION_STORE, paperId);
}

export async function deleteConversation(paperId: string) {
  const db = await getDB();
  await db.delete(CONVERSATION_STORE, paperId);
}
