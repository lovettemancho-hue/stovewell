# Stovewell store

A storefront with live chat between customers and the shop, and an admin side for products with photos and videos, chats and settings.

- `public/index.html`: the store
- `public/admin.html`: the owner's side
- `functions/index.js`: prices orders, updates the inbox, sends phone notifications
- `firestore.rules`, `storage.rules`: who can read and write what

Until `public/js/config.js` is filled in, both pages run as a demo saved in one browser.

## Go live with Firebase

1. Create a project at console.firebase.google.com and switch it to the Blaze plan. Functions and photo storage need it. Set a budget alert.
2. Authentication: turn on **Anonymous** and **Email/Password**. Add the owner under Users and copy the User UID.
3. Firestore: create the database in `nam5` (United States), production mode. Add a collection `admins` with a document whose ID is the owner's UID. It can be empty.
4. Storage: click Get started.
5. Project settings > General: add a web app and copy its config into `public/js/config.js`.
6. Project settings > Cloud Messaging: generate a Web Push key pair and paste the public key as `vapidKey`.
7. Deploy, one line at a time:

       npm install -g firebase-tools
       npm --prefix functions install
       firebase login
       firebase deploy --project YOUR_PROJECT_ID

   Say yes if it asks to let Storage rules read Firestore.
8. Open `/admin.html` on the owner's phone and sign in. On iPhone, use Share > Add to Home Screen first and open it from there. Then Settings > Turn on for this phone.

If you pick another Firestore region, set the same region in `functions/index.js`.

## Test

`npm install` then `npm test` runs the Firestore rule tests. It needs Java 25. GitHub Actions runs them on every push. Do not deploy the rules while they fail.
