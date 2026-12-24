# Pawvermore Code Guide

## 1. Components
- **Frontend (`public/`)**: six pages using the Bootstrap grid, a responsive navbar and JavaScript DOM updates
- **Backend (`src/`, `server.js`)**: Express serves the pages (`express.static`) and the REST API
- **Database**: MongoDB holds all data, accessed through Mongoose
- **Auth**: bcrypt password hashes, JWT authentication, role-based access

| Page | Purpose |
|---|---|
| index.html | Home, statistics, featured pets |
| pets.html | Search, filter, details, apply |
| tracking.html | View, edit, cancel applications; history |
| profile.html | Edit profile |
| contact.html | Send a message |
| admin.html | Pets, applications, members, follow-ups, messages, logs |

## 2. Folder structure
```
pawvermore/
├── server.js               entry point: connect to DB, then listen
├── package.json            dependencies and npm scripts
├── .env.example            environment variable template
├── render.yaml             Render deployment settings
├── src/
│   ├── app.js              wires middleware and routes
│   ├── config/  env.js, db.js                reads .env, connects MongoDB
│   ├── models/  Pet, User, Application, Followup, Message, Log, base   schemas and models
│   ├── middleware/  auth, errors, validateId login, roles, ids, errors
│   ├── routes/  auth, pets, applications, users, followups, messages, misc  REST API
│   └── utils/   HttpError, pick
├── public/
│   ├── index / pets / tracking / profile / contact / admin .html   web pages
│   ├── css/style.css       the original styles
│   └── js/  i18n, common, layout, pages/*    browser logic
├── scripts/ seed.js, pets.seed.json          starter data
└── tests/   api.test.js                      automated tests
```

## 3. Modified and new files
The original project was a single HTML file, now split into:
- **Adapted from the original:** the six pages, `css/style.css` (original CSS plus small-screen rules), `js/layout.js` (navbar, footer, modals), `js/i18n.js`, `js/common.js`, `js/pages/*`, `scripts/pets.seed.json` (the same 20 pets)
- **New:** `server.js`, `src/`, `scripts/seed.js`, `tests/`, `.env.example`, `.gitignore`, `package.json`, `render.yaml`, `README.md`, `docs/`
- **Removed:** the `localStorage` database, hardcoded accounts and passwords, the sample-code modal and ZIP generator (no button opened them; real code replaces them)
- **Fixed:** XSS through `innerHTML`, login buttons staying visible after login, staff being able to make themselves admin, tracking/admin tables not switching language

## 4. How the frontend talks to the backend
Every page uses `api()` in `common.js`. It calls `fetch('/api/...')`, sends JSON and the token, and turns errors into notifications.
Flow: form → `validateForm` → `api()` → Express route → Mongoose → MongoDB → JSON → DOM update.

```js
// public/js/pages/contact.js
onSubmit('contactForm', async (form) => {          // validate the form first
  const body = { name: $('contactName').value, email: $('contactEmail').value, /* ... */ };
  await api('/messages', { method: 'POST', body }); // fetch('/api/messages')
  resetForm(form);                                  // update the DOM
  showToast(t('message_sent'));
});
```

## 5. REST API and the four methods
Shortened from `src/routes/pets.js`. `:id` is a path parameter; `req.body` is the JSON parsed by `express.json()`.

```js
router.get('/:id', async (req, res) => res.json(await findPet(req.params.id)));       // READ
router.post('/', staffOnly, async (req, res) => {
  const pet = await Pet.create(pick(req.body, FIELDS));                              // CREATE
  res.status(201).json(pet);
});
router.put('/:id', staffOnly, async (req, res) => {
  const pet = await findPet(req.params.id);
  pet.set(pick(req.body, FIELDS));
  await pet.save();                                                                  // UPDATE
  res.json(pet);
});
router.delete('/:id', staffOnly, async (req, res) => {
  const pet = await findPet(req.params.id);
  await pet.deleteOne();                                                             // DELETE
  res.json({ deleted: true });
});
```
`pick()` accepts only allowed fields, so nobody can slip in `role: 'admin'`. Express 5 passes errors from `async` handlers to `errorHandler`.

## 6. Schemas and models
A schema defines the shape and rules; the model performs CRUD (`find`, `create`, `save`, `deleteOne`).

```js
//  src/models/Pet.js
const petSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 80 },
  type: { type: String, required: true, enum: ['Dog', 'Cat'] },
  age:  { type: Number, required: true, min: 0.1 },
  status: { type: String, enum: ['Available','Pending','Adopted'], default: 'Available' },
}, { timestamps: true });
module.exports = mongoose.model('Pet', petSchema);
```
Models: `Pet` (main entity), `User`, `Application` (references User and Pet), `Followup`, `Message`, `Log`.

## 7. Connecting to MongoDB
```js
// server.js
connectDB(mongoUri).then(() => app.listen(port));
// src/config/db.js
await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
```
The server listens only after the database connects; otherwise it prints the error and exits.

## 8. CRUD across the system
| Data | Create | Read | Update | Delete |
|---|---|---|---|---|
| Pets | admin.html | everyone | admin.html | admin.html |
| Applications | members | tracking/admin | owner (text), staff (status) | owner (pending), admin |
| Users | self-register | admin.html | profile/admin | admin |
| Follow-ups | staff | staff | staff | staff |
| Messages | everyone | staff | API only | staff |

**Adoption rules:** applying makes the pet `Pending`; approval makes it `Adopted`; rejection or cancellation returns it to `Available`.
Applying uses `findOneAndUpdate` conditional on `status: 'Available'`, so only one of two simultaneous applicants succeeds.

## 9. Login and authentication
```js
const passwordHash = await bcrypt.hash(password, 12);                 // register
const ok = await bcrypt.compare(password, user.passwordHash);         // login
const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: '8h' });
const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] }); // requireAuth
router.post('/', requireAuth, requireRole('admin', 'staff'), handler);   // access control
```
1. Register: only the hash is stored; the role is always `customer`.
2. Login: the token is kept in `sessionStorage` (closing the tab logs out).
3. `requireAuth` verifies the token and reloads the user, so role changes apply at once.
4. `requireRole` enforces permissions on the server; hiding buttons is only cosmetic.

Also: login rate limit, `helmet` (CSP), `sanitizeFilter` against NoSQL injection, output escaping.
Not included: password reset and email verification.

## 10. Environment variables
`src/config/env.js` loads `.env` with `dotenv` and stops if `MONGODB_URI` or `JWT_SECRET` is missing. `.env` is in `.gitignore`; never commit it.

## 11–12. Install and run locally
See the [README](../README.md#ติดตั้งและรัน--install-and-run): `npm install` → create `.env` → `npm run seed` → `npm start`.

## 13. Testing the API and database
`npm test` runs 8 groups: seed, login, permissions, CRUD, adoption workflow, follow-ups/messages, members, and **data surviving a server restart**.

Manual test with curl (Git Bash/macOS/Linux):
```bash
BASE=http://localhost:3000/api
# Log in: copy "token" from the response
curl -X POST $BASE/auth/login -H "Content-Type: application/json" \
  -d '{"email":"YOUR_ADMIN_EMAIL","password":"YOUR_ADMIN_PASSWORD"}'
TOKEN=paste_token_here

# POST
curl -X POST $BASE/pets -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Demo","type":"Dog","breed":"Mixed","age":2,"gender":"Male","health":"Good","vaccine":"Done","desc":"Demo pet","image":"https://placehold.co/600x400"}'
ID=paste_id_here
# GET
curl $BASE/pets/$ID
# PUT
curl -X PUT $BASE/pets/$ID -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"name":"Demo 2"}'
# DELETE
curl -X DELETE $BASE/pets/$ID -H "Authorization: Bearer $TOKEN"
```
In MongoDB Compass open `pawvermore` → `pets`, restart the server, and GET again.

## 14. Deployment
See [Deploy in the README](../README.md#deploy-render--mongodb-atlas).
