const DB_NAME = 'TourRankAuthDB'
const STORE_NAME = 'users'
const DB_VERSION = 1

export type UserRecord = {
  username: string
  password: string
  createdAt: string
}

function dbPromise(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'username' })
      }
    }
  })
}

export async function userExists(username: string): Promise<boolean> {
  const db = await dbPromise()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const req = store.get(username)
    req.onsuccess = () => resolve(!!req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function getUser(username: string): Promise<UserRecord | undefined> {
  const db = await dbPromise()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const req = store.get(username)
    req.onsuccess = () => resolve(req.result as UserRecord | undefined)
    req.onerror = () => reject(req.error)
  })
}

export async function createUser(username: string, password: string): Promise<UserRecord> {
  const exists = await userExists(username)
  if (exists) throw new Error('Username already registered')
  const record: UserRecord = {
    username,
    password,
    createdAt: new Date().toISOString(),
  }
  const db = await dbPromise()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const req = store.add(record)
    req.onsuccess = () => resolve(record)
    req.onerror = () => reject(req.error)
  })
}

export async function validateCredentials(username: string, password: string): Promise<boolean> {
  const user = await getUser(username)
  return !!user && user.password === password
}
