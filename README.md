# Survey Manager

Field survey forms for the ASHA1 project. Anyone with the link can open the forms
in any browser, on a phone or a computer, sign in with a Google account, and submit.

**How it works:** this repository holds only the form pages. When a form is
submitted, the page sends it to the Google Apps Script web app named in
`config.js`. The script writes the row into the Google Sheet (each form in its
own tab, right after the last row) and saves uploaded files in Google Drive
(`Survey Manager / Form / Surveyor / Work`). Nothing is stored on GitHub.

## Forms

| Section | Form | Page |
|---|---|---|
| Plot Monitoring & Verification | Mapping Re-do 2024-26 | `mapping-redo.html` |
| | CCB Sighting / Event | `ccb-sighting.html` |
| | Plot Visit — Full Inspection 2024-26 | `plot-visit.html` |
| Beneficiary Onboarding & Community Engagement | Beneficiary Baseline Survey | `baseline.html` |
| | Meeting Record (LSC etc.) | `meeting.html` |
| Plantation Operations & Grievance Redressal | Grievance, Fencing & Plantation | `grievance-fencing-plantation.html` |

## Settings (`config.js`)

| Setting | What it is |
|---|---|
| `SM_API_URL` | The Apps Script **Web app URL** (Deploy ▸ Manage deployments). Execute as: Me. Who has access: Anyone. |
| `SM_GOOGLE_CLIENT_ID` | The OAuth **Web client ID** from Google Cloud (Google Auth Platform ▸ Clients). The same value goes in `GOOGLE_CLIENT_ID` in Code.gs. Blank = no sign-in. |

## Sign-in

With a client ID set, every page first shows Google's account chooser. Any Google
account can sign in; the phone stays signed in for 30 days. Several accounts can
be signed in on one phone, and each form's **email** list shows them. The chosen
email is saved with the entry (`submitted_by`).

## Finding the plot from GPS

The plot boundaries (GeoJSON with an LPC column) are kept in Google Drive, not
here; Code.gs `PLOT_BOUNDARY_FILE` points to the file. Only signed-in users can
download them. Capturing GPS in Mapping Re-do, Plot Visit, CCB Sighting or
Grievance / Fencing finds the plot you are standing in and fills the LPC and plot
details. **Fetch / Look up** and searching the LPC still work for office use.

## Updating

| Change | What to do |
|---|---|
| Options, lists, saving rules (Code.gs only) | Deploy ▸ Manage deployments ▸ ✏ ▸ **New version**. Nothing changes here. |
| A form page | Update it in Apps Script **and** upload the new page here (same file name). |
| New plot boundaries | Replace the GeoJSON in Drive (**Manage versions ▸ Upload new version** keeps the same link). Phones pick it up by themselves. |
| New Apps Script deployment (new link) | Edit `config.js` here and paste the new link. |

Always choose **New version** in the existing deployment, never **New deployment**:
that keeps the link the same.
