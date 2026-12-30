1. Create a NEW Google Sheet for this couple and copy its ID (the long code in its URL between /d/ and /edit).
2. Open Extensions > Apps Script.
3. Replace script content with code from google-apps-script/code.gs, paste the sheet ID into SPREADSHEET_ID, then run `setup` once and allow access. It creates the RSVP and WISH tabs.
4. Click Deploy > New deployment.
5. Select type: Web app.
6. Execute as: Me.
7. Who has access: Anyone.
8. Deploy and copy the Web App URL.
9. In your project root, create a file named .env with:

VITE_GOOGLE_APPS_SCRIPT_URL=YOUR_WEB_APP_URL

10. Restart Vite dev server. On Vercel, add the same variable under Settings > Environment Variables and redeploy.

Notes:
- If you update Apps Script code later, redeploy a new version.
- The frontend sends RSVP to sheet RSVP and wishes to sheet WISH.
