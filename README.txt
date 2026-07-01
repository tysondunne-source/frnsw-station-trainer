FRNSW Station Trainer - PWA

What this is
- A small offline-capable web app for station quick recall.
- Works best when hosted online with HTTPS, then saved to the phone Home Screen.
- Includes allocated station numbers from 001-100 range.

How to share it with others
Option A - easiest reliable option: GitHub Pages
1. Create a free GitHub account if needed.
2. Create a new repository, for example frnsw-station-trainer.
3. Upload all files in this folder, keeping the same structure.
4. Go to Settings > Pages.
5. Under Build and deployment, choose Deploy from a branch.
6. Choose main branch and /root.
7. GitHub gives you a public link.
8. Share that link with others.
9. On iPhone: open the link in Safari, tap Share, then Add to Home Screen.
10. On Android: open the link in Chrome, tap menu, then Add to Home screen.

Option B - Cloudflare Pages
1. Create a free Cloudflare account.
2. Go to Workers & Pages > Create > Pages.
3. Upload this folder as a direct upload.
4. Cloudflare gives you a public link.
5. Share the link, then users add it to their Home Screen.

Important iPhone note
- Do not rely on opening the raw HTML file from Gmail, Google Drive, or the Files app. iPhones often block or limit JavaScript and offline features when an app is opened that way.
- Host it through GitHub Pages or Cloudflare Pages, then open the web link in Safari.

How to update stations
- Open stations.js.
- Add or edit lines in this format:
  {num:'099',name:'Example Station'},
- Save, upload the updated file, and refresh the app.

Privacy
- No accounts.
- No tracking.
- Results are saved only on the user's own device using localStorage.
