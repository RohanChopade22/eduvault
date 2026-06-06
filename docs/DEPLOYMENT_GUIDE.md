# Deployment Guide

## Build

```bash
npm install
npm --prefix functions install
npm run build
```

## Configure Firebase Project

```bash
firebase use --add
firebase functions:secrets:set RAZORPAY_KEY_ID
firebase functions:secrets:set RAZORPAY_KEY_SECRET
firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
```

## Deploy Everything

```bash
firebase deploy
```

## Production Checklist

- Firebase web config is set in the hosting build environment.
- Razorpay live keys are configured as Functions secrets.
- Razorpay webhook points to the deployed `razorpayWebhook` HTTPS URL.
- Admin user has `{ admin: true }` custom claim.
- Firestore indexes are deployed and built.
- Custom domain is connected in Firebase Hosting.
- `VITE_SITE_URL` matches the public domain before `npm run build`.
- Google Search Console verifies the domain and reads `/sitemap.xml`.

