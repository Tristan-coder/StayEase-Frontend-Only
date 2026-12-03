<p align="center"><img src="public/stayease-logo.svg" width="375" alt="StayEase boutique hotel demo"></p>

# StayEase

An editorial hotel booking demo for a fictional boutique property in El Nido, Palawan. Guests can explore rooms, check dates and capacity, complete a simulated reservation, print a summary, and cancel. The demo admin can manage physical inventory, check arrivals, and review analytics.

> **No actual reservations, payments, or authentication.** This is a portfolio frontend. Use fictional details only. Do not enter payment card data or real guest information.

![StayEase homepage](docs/stayease-home.jpg)

## Windows quick start

1. Install **Node.js 24**.
2. Extract the full release ZIP. Keep the `out` folder next to **Start StayEase.cmd**.
3. Double-click **Start StayEase.cmd** and leave the window open.
4. Open **http://127.0.0.1:4179**.

The prebuilt version requires no `npm install`. The launcher serves static files on this computer. Opening `out/index.html` directly does not work.

## Try a complete reservation

1. On the homepage choose two future nights, **2 adults**, and **Deluxe King Room**. Select **Explore availability**.
2. Open the room. Try the photo viewer and calendar, then choose **Reserve now**.
3. Review your stay and continue. Use **Use fictional guest details**, go to review, accept the demo terms, and confirm. At the default ₱4,200 rate, two nights plus the ₱350 demo fee total **₱8,750**.
4. Reload the confirmation to verify it’s saved. **Print Booking Summary** opens your browser’s print dialog.
5. Go to **My Bookings → Cancel booking → Confirm cancellation** before the arrival date. The record moves to **Cancelled**, and the physical room is available for those dates again.
6. Go to **Demo sign in → Continue as demo admin** to see the updated reservation and edit demo room status.

## Demo profiles and data

| Access | How to enter | What you see |
| --- | --- | --- |
| Browser guest | Start browsing without signing in | Guest reservations created without a demo profile |
| Demo guest | Sign in as **Alex Reyes** | The sample guest’s local reservations |
| Demo administrator | Sign in as **Maya Santos** | All local reservations, physical inventory, analytics, and settings |
| New demo guest | Use the registration screen with a fictional name and email | Your new browser-local demo profile |

The initial dataset has one fictional hotel, **8 room types, 16 individually assigned physical rooms, 15 example reservations, and 8 fictional guest testimonials**. Demo role switching uses no passwords. Browser guest reservations are separate from signed-in profile reservations. Use the same URL and browser profile to see your changes.

To restore the original sample data, open **Administration → Settings → Reset demo data**, type **RESET**, and confirm. This removes local demo changes and signs you out.

## Developer setup

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd test
npm.cmd run build
```

Use the URL printed by Next for development. The production build is a static export in `out/`; serve it from the root of a static host. The provided launcher is for local review only. No deployment is included.

To run the browser walkthrough, install Chromium once with `npx.cmd playwright install chromium`. Build, run `node scripts/serve.mjs` in one terminal, and run `npm.cmd run test:browser` in another. On macOS and Linux omit `.cmd`.

- **App routes:** `src/app/`
- **Guest and administration features:** `src/features/`
- **UI components:** `src/components/`
- **Inventory, pricing, validation, and local repository:** `src/domain/`
- **Verification:** [Test coverage and limitations](docs/VERIFICATION.md)

**Stack:** Next.js App Router with static export, React, strict TypeScript, Tailwind, a customized shadcn/ui-style Radix Button, Lucide, Motion, React Hook Form, Zod, date-fns, React DayPicker, Recharts, and browser localStorage.

## Brand and visual assets

The ivory, navy, and champagne palette pairs Playfair Display and Manrope. The hotel and room pictures are generated illustrations of an imagined property, not photographs of a bookable hotel. Keep `public/` and `docs/` with the README so the images render on GitHub.

- [SVG wordmark](public/stayease-logo.svg)
- [Transparent PNG wordmark](docs/stayease-logo.png)
- [App icon and favicon](public/mark.svg)
