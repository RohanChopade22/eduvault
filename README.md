# EduVault

EduVault is a production-oriented React and Firebase platform for engineering students to access notes, previous year question papers, important questions, study material, and premium content.

## Features

- Email/password authentication, forgot password, and Google sign-in.
- Student dashboard with premium status, saved notes, payment history, and download history.
- Notes explorer with branch, semester, subject, university, PDF viewer, downloads, and saved notes.
- Previous year question papers explorer with exam-year filtering.
- Premium membership flow using Razorpay Checkout and Firebase Cloud Functions verification.
- Admin panel for analytics, uploads, content editing/deletion, users, and payments.
- Dark mode, mobile responsive layout, SEO meta tags, sitemap generation, and Firebase Hosting deployment.
- Firestore and Storage security rules with admin and premium custom claim checks.

## Project Structure

```text
.
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   └── DEVELOPMENT_ROADMAP.md
├── functions/
│   ├── index.js
│   └── package.json
├── public/
│   ├── robots.txt
│   └── site.webmanifest
├── scripts/
│   └── generate-sitemap.mjs
├── src/
│   ├── components/
│   ├── config/
│   ├── contexts/
│   ├── data/
│   ├── pages/
│   ├── services/
│   ├── styles/
│   └── utils/
├── firebase.json
├── firestore.indexes.json
├── firestore.rules
├── storage.rules
└── package.json
```

## Local Setup

1. Install dependencies.

```bash
npm install
npm --prefix functions install
```

2. Create `.env` from `.env.example` and fill Firebase web app values plus the public Razorpay key id.

3. Start the app.

```bash
npm run dev
```

4. Start Firebase emulators when testing backend behavior.

```bash
npm run emulators
```

## Firebase Setup

1. Create a Firebase project.
2. Enable Authentication providers: Email/Password and Google.
3. Create a Firestore database in production mode.
4. Enable Firebase Storage.
5. Create a Web App in Firebase project settings and copy the values into `.env`.
6. Deploy rules and indexes.

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

7. Set an admin claim for your admin user.

```bash
firebase auth:import users.json
```

For direct custom-claim assignment, run an Admin SDK script from a trusted machine:

```js
await admin.auth().setCustomUserClaims(uid, { admin: true });
```

8. Sign out and sign back in after custom claims change.

## Razorpay Setup

Set Firebase Functions secrets:

```bash
firebase functions:secrets:set RAZORPAY_KEY_ID
firebase functions:secrets:set RAZORPAY_KEY_SECRET
firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
```

Deploy functions:

```bash
firebase deploy --only functions
```

Add the public key id to `.env`:

```bash
VITE_RAZORPAY_KEY_ID=rzp_live_your_public_key_id
```

Cloud Functions create Razorpay orders, verify checkout signatures, write payment status, and grant premium membership using custom claims.

## Deployment

```bash
npm run build
firebase deploy
```

Before production launch, update:

- `.firebaserc` project id.
- `VITE_SITE_URL` in hosting build environment.
- `public/robots.txt` sitemap URL if the domain changes.
- Razorpay webhook URL to the deployed `razorpayWebhook` function.
- Google AdSense client id in `VITE_ADSENSE_CLIENT`.

## Security Notes

- Admin writes are enforced by Firebase custom claims.
- Premium reads are enforced by Firestore and Storage custom claims.
- Razorpay secrets never appear in client code.
- Users cannot self-create admin profiles through Firestore rules.
- The admin UI is a convenience layer; rules are the source of truth.

