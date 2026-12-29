# Harvest 1.2.0

Use Node 24 LTS. From the project directory run npm install then npm start. Open http://127.0.0.1:4317/ and /?staff for the manager console. The first local run writes random role keys to .local.json. This file and .local-state.json stay private. Never upload them or share the manager key.

For phone testing use a secure HTTPS host with a commercial-use allowance for business demonstrations. The supplied Vercel Hobby build is for personal noncommercial evaluation only. The server uses private Vercel Blob when VERCEL is set. Configure HARVEST_CONFIG as a sensitive variable with unique keys MANAGER, COUNTER, KITCHEN, COFFEE, WAITER and SECRET, and Web Push VAPID keys PUB and PRIV. No keys are bundled. Restrict credentials and storage to trusted builds.

## Walkthrough

- /pitch.html prints four QR codes using the current domain. The oats bowl is /?dish=i0. The other three sample dishes are /?dish=i64, /?dish=i32 and /?dish=i90. Rotate the models or play their animations. Native AR depends on device support. Illustrations, timings, portion sizes and ingredients require café confirmation.
- /?staff opens the five-role login. In Settings verify tables, tax and UPI first. Keep public ordering paused for demos. The POS can still send a test order. Use separate browser profiles for simultaneous staff roles.
- Use the Menu panel to add categories and edit products. Supply HTTPS links to hosted GLB files at actual scale and optional USDZ files. The width field is descriptive. Remove the model URL to disable AR. The four guided demos are authored in public/tour.js and models.js.
- Payment is manually confirmed after checking the merchant app. Sales are based on payment time in India. Discounts, refunds, accounting reconciliation and delivery dispatch are outside this prototype.
- This pilot uses one revision-checked JSON file. Before running a public service, move orders and accounting to transactional storage, add individual staff accounts, backups, a durable rate limiter and signed table sessions. Confirm notification permissions on actual phones.
- Menu sources are Harvest's Instagram and https://anyflip.com/bookcase/hfnaw. Verify daily specials, stock, allergens, pricing and tax before accepting orders.

## Free portable preview

Run node portable.js after npm run build. The showcase directory is a separate, static, read-only preview for a free commercial-compatible static host. It contains no billing, staff access or credentials. Open /pitch.html on the chosen host to print that host's QR codes.

Menu printing: /menu.html prints the available menu at the current domain. Adding a GLB in the menu editor enables a QR beside that dish. In Settings, use a direct HTTPS MP4/WebM to replace the garden hero image, or leave blank. Events text can be updated there too.
