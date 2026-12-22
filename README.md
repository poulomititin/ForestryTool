# Survey Manager

Field survey forms for the ASHA1 project. Anyone with the link can open the forms
in any browser, on a phone or a computer, and submit.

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

## Connection

`config.js` holds the Apps Script **Web app URL** (Apps Script ▸ Deploy ▸
Manage deployments). The deployment must be:

- **Execute as:** Me
- **Who has access:** Anyone

The home page shows **✓ Connected** when the link works. If it shows ✗, it
says what to fix.

## Updating

| Change | What to do |
|---|---|
| Options, lists, saving rules (Code.gs only) | Deploy ▸ Manage deployments ▸ ✏ ▸ **New version**. Nothing changes here. |
| A form page | Update it in Apps Script **and** upload the new page here (same file name). |
| New Apps Script deployment (new link) | Edit `config.js` here and paste the new link. |

Always choose **New version** in the existing deployment, never **New deployment**:
that keeps the link the same.
