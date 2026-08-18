// Firebase Storage — védett fájlkezelés (Cloud Function-al)
// Betöltés: <script src="/firebase-storage.js"></script>
// Használat: openProtectedFile('topic', 'fájlnév.jpg')
//
// A letöltéshez a szerveroldali getProtectedFileUrl Cloud Function-t hívja,
// amely ellenőrzi a bejelentkezést + jogosultságot, majd egy 1 percig
// érvényes, aláírt (signed) URL-t ad vissza. Így a fájl nem érhető el
// nyilvános, tartós linkkel.

// Védett fájl megnyitása új lapon
async function openProtectedFile(topic, fileName) {
  // 1. Auth ellenőrzés (gyors kliensoldali előszűrés)
  const user = firebase.auth().currentUser;
  if (!user) {
    alert('A fájl megnyitásához be kell jelentkezned.');
    window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
    return;
  }

  // 2. Szerveroldali hitelesítés + rövid lejáratú URL lekérése
  try {
    const getProtectedFileUrl = firebase.app().functions('europe-west1').httpsCallable('getProtectedFileUrl');
    const result = await getProtectedFileUrl({ topic: topic, fileName: fileName });
    const url = result.data && result.data.url;
    if (!url) {
      alert('Hiba történt a fájl megnyitásakor.');
      return;
    }
    window.open(url, '_blank');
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