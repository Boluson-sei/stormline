// Public web settings for Google sign-in. Access is controlled by the Firestore rules, not by hiding these.
// Set to false to hide the Google sign-in button.
var STORMLINE_GOOGLE_READY = true;
window.STORMLINE_FIREBASE = !STORMLINE_GOOGLE_READY ? null : {
  apiKey: "AIzaSyAkaEP0ANnXYLIuHJ8REfZT69uQ7rIPeN0",
  authDomain: "stormline-ef129.firebaseapp.com",
  projectId: "stormline-ef129",
  storageBucket: "stormline-ef129.firebasestorage.app",
  messagingSenderId: "966384806269",
  appId: "1:966384806269:web:c809d4a64e18bb707f8414"
};
// null uses the free public PeerJS connection service.
window.STORMLINE_PEER = null;
