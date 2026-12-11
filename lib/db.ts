import { openDB, type IDBPDatabase } from "idb";

export interface Paper {
  id: string;
  title: string;
  fileName: string;
  size: number;
  uploadedAt: string;
  file: Blob;
}

const DB_NAME = "researchHub-db";
const STORE_NAME = "papers";

let dbPromise: Promise<IDBPDatabase> | undefined;

function getDB() {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB is only available in the browser.");
  }

  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, {
            keyPath: "id",
          });
        }
      },
    });
  }

  return dbPromise;
}

export async function savePaper(paper: Paper) {
  const db = await getDB();
  await db.put(STORE_NAME, paper);
}

export async function getPapers(): Promise<Paper[]> {
  const db = await getDB();
  return db.getAll(STORE_NAME);
}

export async function deletePaper(id: string) {
  const db = await getDB();
  await db.delete(STORE_NAME, id);
}
