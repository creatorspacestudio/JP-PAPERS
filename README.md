# JP Paper & Packaging Industries

This is the plain HTML, CSS and JavaScript version of the JP Papers website. It does not use React, Vite or a frontend build step.

## Render

Create or update a Render Blueprint from `render.yaml`. The `jp-papers` service is a static site with the repository root as its publish directory. The optional `jp-papers-api` service is retained for the existing `/health` endpoint; the website sends authentication, quote, contact and order data directly to Firebase.

If you already have a Render static service, update its build command to `echo "Static site ready"` and publish directory to `.`. Do not use `dist`.

## Firebase

The public web app configuration is in `firebase-config.js`. It is expected to be public. Do not put Firebase Admin service-account keys in this file or in Git.

Enable Email/Password in Firebase Authentication. Create a Firestore database and deploy `firestore.rules`. Deploy `storage.rules` if artwork uploads are required.

Guest quote, contact and order requests are written to `submissions`. Account profiles are stored under `users/{uid}`. Artwork attachments require a signed-in user and are stored under `enquiries/{uid}/`.

## Product images

The current product images are served from the included `products/` directory. To move them to Cloudinary, the project needs the correct Cloudinary account and upload preset; no credentials or upload preset were included in the source archive, so this version does not pretend those images are remotely hosted.

## Local preview

Serve this folder with any static HTTP server. Opening `index.html` directly as a `file://` URL is not supported because the app uses ES modules and Firebase SDK modules over HTTPS.
