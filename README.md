# JP Paper & Packaging Industries

Static HTML, CSS and JavaScript storefront. There is no React or Vite build.

## Render deployment

The `jp-papers` static service publishes the repository root. The `jp-papers-api` Node service runs from `backend/`.

## Firebase setup

1. Enable Email/Password under Firebase Authentication.
2. Create the Firestore database and enable Firebase Storage.
3. Deploy `firestore.rules` and `storage.rules` with the Firebase CLI.
4. Keep the Firebase web configuration in `firebase-config.js`. It is public client configuration, not an admin credential.

## Secure first admin setup

1. Create the admin user in Firebase Authentication with the exact email that will be set as `ADMIN_EMAIL`.
2. Set `adminEmail` in `firebase-config.js` to the exact admin email. Create that account and complete the email verification link before admin activation.
3. Create a Firebase service account JSON from Firebase project settings / service accounts. Keep the JSON private.
4. In Render, set `FIREBASE_SERVICE_ACCOUNT` to the complete JSON, `ADMIN_EMAIL` to the verified admin email, and `ADMIN_BOOTSTRAP_SECRET` to a long random secret.
5. Redeploy the API. Sign in with the verified admin account, open Account, enter the bootstrap secret once, then activate admin access. The backend checks the Firebase ID token, verified email, allowlisted email and secret before setting the Firebase custom claim `admin: true`.
6. Sign out and back in if the browser does not refresh the claim.

Do not put the service account JSON or bootstrap secret in GitHub, frontend files, or chat. Admin panel access is based on the Firebase custom claim and Firestore rules, not merely on matching an email in browser code.

## Admin panel

The admin panel supports product drafts/publishing, customer records, order/enquiry status updates and company-wide announcements. Import the starter catalogue as drafts from Admin > Overview, review each item and publish only accurate listings.

## Product images

Product listings accept an image URL. Existing images remain local in `products/`. Moving all images to Cloudinary requires the correct Cloudinary cloud name and an unsigned upload preset. Do not expose a Cloudinary API secret in frontend code.

## Notifications

Company announcements are shown in the Notifications page. Account-specific notifications can be stored under `users/{uid}/notifications/{notificationId}` by trusted admin workflows.

## Local preview

Serve the repository folder with a static web server. Do not open `index.html` using `file://`; the app uses JavaScript modules and Firebase SDK imports.
