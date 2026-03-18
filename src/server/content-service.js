const DB_NAME = 'VisualizeDB';
const DB_VERSION = 3;
const STORE_NAME = 'documents';
const TEMPLATE_STORE = 'templates';

/**
 * Service to handle persistence of generated documents using IndexedDB.
 */
export const contentService = {
  init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(TEMPLATE_STORE)) {
          db.createObjectStore(TEMPLATE_STORE, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  async _withStore(storeName, mode, fn) {
    const db = await this.init();
    return fn(db.transaction([storeName], mode).objectStore(storeName));
  },

  saveDocument(doc) {
    const record = { ...doc, id: doc.id || Date.now().toString(), timestamp: Date.now() };
    return this._withStore(STORE_NAME, 'readwrite', (store) =>
      new Promise((res, rej) => {
        const req = store.put(record);
        req.onsuccess = () => res(record);
        req.onerror = () => rej(req.error);
      })
    );
  },

  getDocuments() {
    return this._withStore(STORE_NAME, 'readonly', (store) =>
      new Promise((res, rej) => {
        const req = store.getAll();
        req.onsuccess = () => res(req.result.sort((a, b) => b.timestamp - a.timestamp));
        req.onerror = () => res([]);
      })
    );
  },

  deleteDocument(id) {
    return this._withStore(STORE_NAME, 'readwrite', (store) =>
      new Promise((res, rej) => {
        const req = store.delete(id);
        req.onsuccess = () => res();
        req.onerror = () => rej(req.error);
      })
    );
  },

  saveTemplate(template) {
    const record = { ...template, id: template.id || Date.now().toString(), timestamp: Date.now() };
    return this._withStore(TEMPLATE_STORE, 'readwrite', (store) =>
      new Promise((res, rej) => {
        const req = store.put(record);
        req.onsuccess = () => res(record);
        req.onerror = () => rej(req.error);
      })
    );
  },

  getTemplates() {
    return this._withStore(TEMPLATE_STORE, 'readonly', (store) =>
      new Promise((res, rej) => {
        const req = store.getAll();
        req.onsuccess = () => res(req.result.sort((a, b) => b.timestamp - a.timestamp));
        req.onerror = () => res([]);
      })
    );
  },

  deleteTemplate(id) {
    return this._withStore(TEMPLATE_STORE, 'readwrite', (store) =>
      new Promise((res, rej) => {
        const req = store.delete(id);
        req.onsuccess = () => res();
        req.onerror = () => rej(req.error);
      })
    );
  },
};
