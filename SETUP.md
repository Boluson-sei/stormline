# Stormline setup

The game is three static files: `index.html`, `game.js` and `config.js`. Any static host works.

## Race with friends
Works once the game is online at a web address. It uses the free public PeerJS service to introduce players, then they connect directly. Some mobile or office networks block direct connections.

## Google sign-in (optional)
1. Go to https://console.firebase.google.com and create a project. The free Spark plan is enough; do not add a card.
2. Build > Authentication > Get started > Google > Enable.
3. Authentication > Settings > Authorized domains: add your game's web address.
4. Build > Firestore Database > Create database > production mode.
5. In Firestore's Rules tab, paste this and publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /saves/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

6. Project settings > Your apps > Web app: copy the `firebaseConfig` values. These are safe to be public.
7. In `config.js`, put in your values and set `STORMLINE_GOOGLE_READY` to `true`.

The sign-in button then appears on the main menu. Without this, progress is saved in the player's own browser.
