# Firebase Setup Guide

## Services

Enable these Firebase products:

- Authentication
- Cloud Firestore
- Cloud Storage
- Cloud Functions
- Firebase Hosting

## Authentication

Enable providers:

- Email/Password
- Google

Set authorized domains for local and production:

- `localhost`
- Your Firebase Hosting domain
- Your custom domain

## Firestore

Use production mode and deploy:

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

Collections are documented in `docs/DATABASE_SCHEMA.md`.

## Storage

Use these top-level folders:

- `notes/`
- `papers/`

Deploy rules:

```bash
firebase deploy --only storage
```

## Admin Access

Admin access requires a Firebase Auth custom claim:

```js
await admin.auth().setCustomUserClaims(uid, { admin: true });
```

The admin must refresh their ID token by signing out and signing back in.

## Premium Access

Premium access is granted by the `verifyRazorpayPayment` function after signature verification. It updates:

- `users/{uid}.premiumStatus`
- `users/{uid}.premiumPlan`
- `users/{uid}.premiumExpiresAt`
- Auth custom claim `{ premium: true }`

