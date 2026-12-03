# StayEase v1.0 verification

- Availability assigns an actual active room from the selected category. Check-in is inclusive and check-out exclusive. A same-day turnover does not overlap. Current and future reservations prevent an administrator from closing or reclassifying their assigned room.
- Two nights at ₱4,200 plus the disclosed ₱350 demo fee total ₱8,750. For 3+ nights only the nightly subtotal gets a 5% discount. Confirmed totals are saved with the reservation, so inventory rate edits do not rewrite past totals.
- Checkout rechecks the latest local inventory before saving. A repeated confirmation with the same request token returns the same reservation. When available, Web Locks serialize writes in tabs on the same origin. Otherwise the check is best-effort; this is not a real inventory lock across browsers or devices.
- Browser storage is validated on read. Unreadable snapshots show a reset recovery path rather than silently overwriting existing data. Storage write failure is reported instead of claiming a booking was saved.
- Past date ranges, occupancy, malformed or empty guest forms, policy acceptance, invalid transitions, and cancellation ownership are checked. Admin can update reservation status only on eligible dates.
- A default sample reservation can be viewed by switching to the named demo guest profile. Contact inquiries are previews only; they are never sent. All numbers, reviews, and hotel imagery are fictional.
- Authentication, booking records, and revenue are demonstrations, not production services. Browser roles do not secure private information. Do not enter real guest information.
- Build and 11 Vitest tests; Chromium suite performs the guest and admin workflows, and checks 16 routes at desktop, tablet, 390 px, and 320 px. This is not a formal accessibility audit or cross-browser certification.
- The Windows launcher's Node static server was tested from the extracted release on Linux. The batch wrapper itself was not executed on Windows.
