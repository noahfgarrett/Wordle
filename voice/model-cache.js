// Match the path and completion markers used by the bundled Vosk 0.0.8 worker.
export const modelURL = new URL('./vosk-model-small-en-us-0.15.tar.gz', import.meta.url).href;

export async function hasSavedModel() {
  const prefix = '/vosk/' + modelURL.replace(/\W/g, '_') + '/';
  try {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('/vosk');
      // A read-only check should not create an empty database on first use.
      request.onupgradeneeded = () => { request.transaction.abort(); resolve(null); };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (!db) return false;
    try {
      if (!db.objectStoreNames.contains('FILE_DATA')) return false;
      const files = db.transaction('FILE_DATA').objectStore('FILE_DATA');
      const exists = name => new Promise((resolve, reject) => {
        const request = files.count(prefix + name);
        request.onsuccess = () => resolve(request.result > 0);
        request.onerror = () => reject(request.error);
      });
      const [extracted, downloaded, archive] = await Promise.all([
        exists('extracted.ok'), exists('downloaded.ok'), exists('downloaded.tar.gz')
      ]);
      return extracted || (downloaded && archive);
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}
