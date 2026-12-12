# FHIM Scientific Committee website

One page (`index.html`) for the Internal Medicine Scientific Committee at Farwaniya Hospital:
the Scientific Meeting poster, timetable, templates, regulations, registration, and the committee admin page.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole website: layout, styles and code |
| `config.js` | Firebase settings. While it is `null`, the site runs in preview mode and saves on the visitor's device only |
| `firestore.rules` | Access rules to paste into Firebase (Firestore Database, Rules) |
| `mark-hospital.png`, `mark-fhim.png` | Logos |

## One-time setup

1. Create a Firebase project with the committee Google account (free Spark plan).
2. Add a Web app and copy its settings into `config.js`.
3. Turn on Firestore Database, then paste `firestore.rules` into its Rules tab and publish.
4. Turn on Authentication with the Google provider, and add this website's address to the authorised domains.
5. In Firestore, create the collection `admins` with one document whose ID is the first owner's email in lower case, with the field `owner` set to `true`.
6. Open the website, choose "Committee sign-in" at the bottom, sign in, open Timetable, and press "Load the starting timetable".

## Data

- `sessions`: one document per Monday (date, unit, topic, option, presenter, or a break with a reason)
- `registrations`: what units send; `pending` until an admin approves or rejects
- `config/settings`: time, place, notice, contacts
- `config/content`: templates, resources and regulations text
- `admins`: who may use the admin page (document ID is the email)
- `history`: a record of admin changes
