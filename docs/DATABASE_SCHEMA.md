# EduVault Database Schema

## Collections

### `users/{userId}`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `userId` | string | yes | Same as Firebase Auth uid |
| `name` | string | yes | Display name |
| `email` | string | yes | Lowercase email |
| `role` | string | yes | `student` or `admin` |
| `premiumStatus` | string | yes | `free`, `active`, `expired` |
| `premiumPlan` | string | no | `semester`, `annual` |
| `premiumExpiresAt` | timestamp | no | Used by UI and scheduled audits |
| `joinedDate` | timestamp | yes | Server timestamp |
| `photoURL` | string | no | Google profile image |
| `lastLoginAt` | timestamp | no | Updated on login |

### `notes/{noteId}`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `title` | string | yes | SEO-friendly display title |
| `slug` | string | yes | Unique route-safe slug |
| `subject` | string | yes | Subject name |
| `subjectCode` | string | no | University subject code |
| `semester` | number | yes | 1 to 8 |
| `year` | string | yes | `FE`, `SE`, `TE`, `BE` |
| `branch` | string | yes | Computer, Mechanical, etc. |
| `university` | string | yes | SPPU by default |
| `pdfUrl` | string | yes | Firebase Storage download URL |
| `storagePath` | string | yes | Storage rule target |
| `premiumOnly` | boolean | yes | Controls access |
| `tags` | array | yes | Search helpers |
| `downloads` | number | yes | Aggregate counter |
| `views` | number | yes | Aggregate counter |
| `uploadedDate` | timestamp | yes | Server timestamp |
| `updatedAt` | timestamp | yes | Server timestamp |
| `createdBy` | string | yes | Admin uid |

### `questionPapers/{paperId}`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `title` | string | yes | Example: Engineering Mathematics I May 2025 |
| `slug` | string | yes | Unique route-safe slug |
| `subject` | string | yes | Subject name |
| `examYear` | number | yes | Paper year |
| `semester` | number | yes | 1 to 8 |
| `branch` | string | yes | Branch name |
| `university` | string | yes | SPPU by default |
| `pdfUrl` | string | yes | Firebase Storage download URL |
| `storagePath` | string | yes | Storage path |
| `premiumOnly` | boolean | yes | Controls access |
| `downloads` | number | yes | Aggregate counter |
| `views` | number | yes | Aggregate counter |
| `uploadedDate` | timestamp | yes | Server timestamp |
| `updatedAt` | timestamp | yes | Server timestamp |
| `createdBy` | string | yes | Admin uid |

### `payments/{paymentId}`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `paymentId` | string | yes | Razorpay payment id after verification |
| `orderId` | string | yes | Razorpay order id |
| `userId` | string | yes | Buyer uid |
| `planId` | string | yes | Selected plan |
| `amount` | number | yes | Amount in INR paise |
| `currency` | string | yes | `INR` |
| `status` | string | yes | `created`, `paid`, `failed` |
| `transactionDate` | timestamp | yes | Server timestamp |
| `razorpaySignature` | string | no | Signature used for audit |

### `downloads/{downloadId}`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `userId` | string | yes | Student uid |
| `contentId` | string | yes | Note or paper id |
| `contentType` | string | yes | `note` or `paper` |
| `title` | string | yes | Snapshot for dashboard |
| `downloadedAt` | timestamp | yes | Server timestamp |

### `savedNotes/{savedId}`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `userId` | string | yes | Student uid |
| `noteId` | string | yes | Saved note id |
| `title` | string | yes | Snapshot for dashboard |
| `savedAt` | timestamp | yes | Server timestamp |

## Required Indexes

- `notes`: `branch`, `semester`, `subject`, `premiumOnly`, `uploadedDate desc`
- `questionPapers`: `branch`, `semester`, `subject`, `examYear desc`
- `downloads`: `userId`, `downloadedAt desc`
- `savedNotes`: `userId`, `savedAt desc`
- `payments`: `userId`, `transactionDate desc`

