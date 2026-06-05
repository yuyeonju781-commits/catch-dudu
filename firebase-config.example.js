export async function saveGameResult(result) {
  const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID",
  };

  const hasConfig = !firebaseConfig.apiKey.startsWith("YOUR_");
  if (!hasConfig) return;

  const [{ initializeApp }, { getFirestore, collection, addDoc }] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js"),
  ]);

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  await addDoc(collection(db, "moleGameResults"), result);
}
