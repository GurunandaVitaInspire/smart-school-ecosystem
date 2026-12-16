# Connect the Google Sheet

One sheet holds all your schools. You do not need Google Cloud Console or an API key.

## 1. Make the sheet
1. Open https://sheets.new and name the sheet, for example "Smart School results". Use an account you will keep.
2. Open **Extensions → Apps Script**.
3. Delete the code shown there, paste everything from `Code.gs`, and press **Save**.
4. In the bar at the top choose the function **setup** and press **Run**. Google asks for permission: allow it. ("Google hasn't verified this app" is normal for your own script: **Advanced → Go to project**.)
5. Optional: in the **Classes** tab type one line per class, for example `ZPHS Gurajanapalli | 10 | A | 45`. That school then accepts only the classes listed, with roll numbers 1 to 45. A school with no lines there accepts classes 1 to 12 and any section and roll number.

## 2. Get the link
1. In Apps Script: **Deploy → New deployment → gear icon → Web app**.
2. Execute as: **Me**. Who has access: **Anyone**. (If "Anyone" is missing, your organisation blocks it: use another Google account.)
3. Press **Deploy** and copy the **Web app URL**. It ends in `/exec`.
4. Open that link in a private window. It must say `"ok":true`.

## 3. Give the link to the site
Vercel → your project → **Settings → Environment Variables** → add `SHEET_URL` with that link → **Deployments → Redeploy**.
Students now have to create an account once, then log in. Remove the variable and redeploy to switch login and recording off.

## Schools
- The **Schools** tab fills the school drop-down on the login page. Add a school: type its name in a new line.
- When a student picks **Others** and creates an account, their school is added to this tab and everyone sees it in the drop-down.
- **Wrong or silly name:** write `No` under **Show in list**. It leaves the drop-down; students who already use it can still log in by choosing Others and typing it.
- Capitals, spaces and dots do not matter ("Z.P.H.S. gurajanapalli" is the same school), but a different spelling is a different school.
- Do not rename or delete a school that students already use: they would no longer be able to log in with the old name.

## Student accounts
- A student chooses **Create account** once (school, name, class, section, roll number, password) and uses **Log in** after that, on any device. The name is kept only in the Accounts tab, for your reference; it is not checked at login.
- Two schools can have the same class and roll number: they are separate students.
- Accounts are in the **Accounts** tab. Passwords cannot be read there, not even by you: only a code made from each one is stored.
- **Forgot the password, or someone else took the roll number:** delete that student's whole row in the Accounts tab. They can then create the account again. Their old results stay.
- After 5 wrong passwords that student must wait 10 minutes.
- Share the sheet only with staff who need it.

## Good to know
- Reports refresh every hour. To refresh now: **Smart School → Refresh reports now** in the sheet's menu (reload the sheet if the menu is missing).
- Change the fail mark (35) and the good mark (60) in the **Settings** tab.
- Do not rename tabs or move columns. Do not type in the report tabs: they are rewritten.
- After changing `Code.gs`: **Deploy → Manage deployments → Edit → New version**. This keeps the same link.
- `setup` says a tab has an older layout: rename that tab as it tells you and run `setup` again.
- New school year: make a new sheet and change `SHEET_URL`.

## How every game is scored
| What the student did | Marks |
|---|---|
| Right first time | 1 |
| Corrected it without being shown the answer | 0.5 |
| Wrong, timed out, skipped, or answer was shown | 0 |
| Maps: dragging a state, drawing a river | How close it was, 0 to 1 |

Accuracy % = marks ÷ questions. Questions never reached because lives ran out count as 0. For a game the student quit, it is marks ÷ questions answered, and reports leave it out of averages and fails.

Test the script: `node google-sheet/test.mjs`
