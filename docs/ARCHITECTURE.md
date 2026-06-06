# EduVault Architecture

EduVault is a Firebase-first web application for engineering students to discover, view, save, and download academic PDFs, with protected premium content and an admin console for content operations.

## System Architecture Diagram

```mermaid
flowchart TD
  Student["Student browser"] --> React["React + Tailwind app"]
  Admin["Admin browser"] --> React
  React --> Auth["Firebase Authentication"]
  React --> Firestore["Cloud Firestore"]
  React --> Storage["Firebase Storage"]
  React --> Functions["Cloud Functions"]
  Functions --> Razorpay["Razorpay Orders + Payments"]
  Functions --> Firestore
  Functions --> Auth
  Admin --> Claims["Admin custom claim"]
  Claims --> Auth
  Hosting["Firebase Hosting"] --> React
```

## Runtime Flow

1. Firebase Hosting serves the Vite React bundle.
2. Firebase Authentication manages email/password and Google sign-in.
3. Firestore stores users, content metadata, downloads, saved notes, payments, and analytics counters.
4. Firebase Storage stores PDFs under structured paths such as `notes/{branch}/{semester}/{file}` and `papers/{branch}/{semester}/{file}`.
5. Firestore and Storage rules enforce authentication, admin-only writes, and premium-only reads.
6. Razorpay order creation and payment verification run only inside Cloud Functions, where API secrets are protected.
7. After a successful verified payment, Cloud Functions update the user document and premium custom claim.

## Route Architecture

| Route | Purpose | Access |
| --- | --- | --- |
| `/` | Search-first landing experience | Public |
| `/login`, `/signup`, `/forgot-password` | Authentication | Public |
| `/dashboard` | Student overview, saved items, history, premium status | Authenticated |
| `/notes` | Branch/year/semester/subject notes explorer | Public, premium gated per item |
| `/papers` | Previous year papers explorer | Public, premium gated per item |
| `/premium` | Plans and Razorpay checkout | Authenticated for checkout |
| `/profile` | Profile and account status | Authenticated |
| `/admin` | Admin analytics | Admin |
| `/admin/content` | Manage notes and papers | Admin |
| `/admin/upload` | Upload PDF content | Admin |
| `/admin/users` | View and manage users | Admin |
| `/admin/payments` | Payment ledger | Admin |

## Security Model

- Students can read public content metadata and their own private data.
- Premium content requires `premium: true` custom claim or `admin: true`.
- Admin content writes require `admin: true` custom claim.
- Razorpay secrets are stored as Firebase Functions secrets.
- Client-side admin checks improve UX, but server security is enforced by Firestore and Storage rules.
- PDF paths are stored as Storage paths and resolved to download URLs only after rule checks.

