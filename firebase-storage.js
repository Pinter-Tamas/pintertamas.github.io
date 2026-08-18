// Firebase Storage — védett fájlkezelés (Cloud Function-al)
// Betöltés: <script src="/firebase-storage.js"></script>
// Használat: openProtectedFile('topic', 'fájlnév.jpg')
//
// A fájl a szerveroldali getProtectedFileUrl Cloud Function-on keresztül
// töltődik be, amely ellenőrzi a bejelentkezést + jogosultságot, majd
// a fájl tartalmát base64-ként adja vissza. A fájl tehát NEM érhető el
// nyilvános URL-lel, és a böngésző csak a válaszból állítja elő.

// Védett fájl megnyitása új lapon
async function openProtectedFile(topic, fileName) {
  // 1. Auth ellenőrzés (gyors kliensoldali előszűrés)
  const user = firebase.auth().currentUser;
  if (!user) {
    alert('A fájl megnyitásához be kell jelentkezned.');
    window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
    return;
  }

  // 2. Szerveroldali hitelesítés + fájl tartalmának lekérése
  try {
    const getProtectedFileUrl = firebase.app().functions('europe-west1').httpsCallable('getProtectedFileUrl');
    const result = await getProtectedFileUrl({ topic: topic, fileName: fileName });
    const contentType = result.data && result.data.contentType;
    const base64 = result.data && result.data.data;

    if (!base64) {
      alert('Hiba történt a fájl megnyitásakor.');
      return;
    }

    // 3. Base64 → Blob, majd megnyitás új lapon
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: contentType || 'application/octet-stream' });
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, '_blank');
  } catch (error) {
    // HttpsError code-ok kezelése
    if (error.code === 'permission-denied' || error.code === 'unauthenticated') {
      alert('Nincs hozzáférésed ehhez a tartalomhoz.');
    } else if (error.code === 'invalid-argument') {
      alert('Érvénytelen kérés.');
    } else if (error.code === 'not-found') {
      alert('A fájl nem található.');
    } else {
      console.error('Letöltési hiba:', error);
      alert('Hiba történt a fájl megnyitásakor. Próbáld újra.');
    }
  }
}