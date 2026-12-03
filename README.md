# JP Papers — React, Firebase and Render

## Included
- Existing React/Vite storefront and product catalogue retained.
- Firebase Email/Password Authentication.
- Firestore user profiles and quote/order/contact submissions.
- Firebase Storage upload for authenticated artwork attachments (PNG/JPG/PDF, max 5 MB).
- Render Blueprint: static frontend plus a small Node health-check API.
- Cloudinary migration script for product images. Product pages automatically use Cloudinary URLs from `src/data/cloudinary-images.json`, with local image fallback until migration is completed.
- SPA rewrite for Render deep links.

## 1. Install and run locally
```bash
npm install
cp .env.example .env
npm run dev
```
The Firebase web configuration is already filled for project `jp-papers`. It is public client configuration, not a service-account credential.

## 2. Enable Firebase services
In Firebase Console for project `jp-papers`:
1. Authentication → Sign-in method → enable Email/Password.
2. Firestore Database → create/enable database.
3. Storage → get started and create the default bucket.

Then publish the included rules:
```bash
npm install -g firebase-tools
firebase login
firebase use jp-papers
firebase deploy --only firestore:rules,storage
```
The included rules let users read/write only their own profile. Browser clients can create quote/order/contact submissions but cannot read, update or delete them. Admin access must be implemented using a trusted server with Firebase Admin SDK; never expose service-account JSON in the frontend or GitHub.

Artwork uploads require a signed-in customer. The current account deletion button deletes the Firebase Auth user and their profile document; submitted business records are intentionally retained and must be handled by an admin/privacy request.

## 3. Cloudinary product image migration
The existing product photos stay available locally until they are uploaded. To move them to the Cloudinary account:
1. In Cloudinary, create an **unsigned upload preset** restricted to the `jp-papers/products` folder.
2. Set the preset in your shell as `CLOUDINARY_UPLOAD_PRESET` (do not commit secrets).
3. Run:
```bash
CLOUDINARY_CLOUD_NAME=YOUR_CLOUD_NAME CLOUDINARY_UPLOAD_PRESET=YOUR_PRESET npm run images:cloudinary
```
The script uploads `public/products/*` and writes the returned secure URLs to `src/data/cloudinary-images.json`. The frontend then uses Cloudinary automatically. The animated loader frames remain local because they are site UI assets, not product photography.

## 4. GitHub and Render
Push the whole project to `https://github.com/creatorspacestudio/JP-PAPERS`.
In Render, create a Blueprint from that repository and review `render.yaml`. It creates:
- `jp-papers` static frontend (Vite build, `dist` output, SPA rewrite).
- `jp-papers-api` Node health endpoint.

Set `ALLOWED_ORIGINS` on the API service to the exact deployed frontend origin(s), comma-separated. The storefront currently writes customer submissions directly to Firestore; the API is a scaffold for the later admin/server workflows. Do not add Firebase service-account JSON to the repository.

## 5. Before public launch
- Review Firestore/Storage rules in Firebase Console and deploy them.
- Add admin-only backend endpoints using Firebase Admin SDK and server-side secrets.
- Configure Cloudinary upload preset and migrate images.
- Replace blank business contact details in `src/config/business.js`.
- Test account creation, sign-in, quote request, checkout request, contact form, attachment upload, mobile navigation and deep links on the deployed domain.
- Confirm all product prices/specifications and legal wording with the business owner.

## Important
This is an integration-ready release candidate, not a claim of production certification. Firebase project setup, Storage activation, Cloudinary preset, Render deployment, and live end-to-end tests still require account-side actions.
