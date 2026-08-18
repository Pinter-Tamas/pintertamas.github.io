// Firebase Storage — védett fájlkezelés
// Betöltés: <script src="/firebase-storage.js"></script>
// Használat: openProtectedFile('topic', 'fájlnév.jpg')

const storage = firebase.storage();

// Téma → Storage mappa elérési út
function getStoragePath(topic, fileName) {
  return 'zar-tartalmak/' + topic + '/' + fileName;
}

// Védett fájl megnyitása új lapon
// Ellenőrzi: be van-e jelentkezve + van-e jogosultsága a témához
async function openProtectedFile(topic, fileName) {
  // 1. Auth ellenőrzés
  const user = firebase.auth().currentUser;
  if (!user) {
    alert('A fájl megnyitásához be kell jelentkezned.');
    window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
    return;
  }

  // 2. Jogosultság ellenőrzés (Firestore)
  try {
    const doc = await firebase.firestore().collection('users').doc(user.uid).get();
    if (!doc.exists) {
      alert('Nincs hozzáférésed ehhez a tartalomhoz.');
      return;
    }
    const allowedTopics = doc.data().allowedTopics || [];
    if (!allowedTopics.includes(topic)) {
      alert('Nincs hozzáférésed ehhez a tartalomhoz.');
      return;
    }
  } catch (error) {
    console.error('Jogosultság ellenőrzési hiba:', error);
    alert('Hiba történt a jogosultság ellenőrzésekor. Próbáld újra.');
    return;
  }

  // 3. Fájl letöltési URL generálása (Firebase Storage)
  try {
    const path = getStoragePath(topic, fileName);
    const ref = storage.ref(path);
    const url = await ref.getDownloadURL();
    window.open(url, '_blank');
  } catch (error) {
    if (error.code === 'storage/object-not-found') {
      alert('A fájl nem található. Lehet, hogy még nem lett feltöltve.');
    } else {
      console.error('Storage hiba:', error);
      alert('Hiba történt a fájl megnyitásakor. Próbáld újra.');
    }
  }
}