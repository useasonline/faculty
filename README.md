# Faculty Portal

## 1. Firebase setup (console.firebase.google.com, project students-backup)
1. Authentication > Sign-in method: enable **Email/Password**.
2. Realtime Database: create it if it does not exist.
3. Realtime Database > Rules: first copy your current rules somewhere safe.
   - If the database is empty and unused, paste all of `database.rules.json` and Publish.
   - If it already holds other data, add only the `portal` block inside your existing `rules`.
   - There must be NO `".read": true`, `".write": true` or `"auth != null"` rule at the top level.
     A top-level rule overrides the stricter rules below it.

## 2. Make the first admin
1. Authentication > Users > Add user.
   Email: `admin@faculty.example.com`, plus a strong password.
2. Copy that user's **User UID**.
3. Realtime Database > Data: create `portal` > `admins` > `<that UID>` with the
   value `true` (boolean, not the text "true").
4. Log in on the website with faculty code `admin` and your password.

Do steps 1-3 before sharing the website address.

## 3. Use it
1. Admin: create a faculty login, then upload `sample-class.csv` for that faculty.
2. Log out, then log in with the faculty code and password.
3. Check that one faculty member cannot see another's class.

## 4. Run on your computer
Opening index.html by double-click will not work. In this folder run
`python -m http.server 8000` and open http://localhost:8000

## 5. Publish on GitHub Pages
1. Upload all these files to a repository (index.html at the top level).
2. Settings > Pages > deploy from the `main` branch.
3. Add your custom domain there, and add the same domain in Firebase under
   Authentication > Settings > Authorized domains.

Never upload real student sheets to the repository.

## Limits
- Forgotten password: the admin cannot reset it from this portal. Use **Block**, then
  create a new login with a new code (e.g. CS01-2) and upload the classes again.
- Anyone who finds the config could register an account through Firebase's API.
  The rules give such an account no access to portal data.
- Block stops data access; it does not delete the account.
