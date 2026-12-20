# Home Heights — Client Demo Walkthrough (5 Minutes)

Use this script for tomorrow's client presentation. Everything runs locally in the browser with no external backend dependencies.

## Step 1 — Hero & Kinetic Animations (1 min)
1. Open `/` (Home).
2. Click the left/right arrows (or press arrow keys) in the **SkyColourWash** hero to show:
   - Elliptical clip-path sky-blue gradient wash
   - Masked letter-by-letter kinetic city title behind the photo
   - 3D pointer-tilt lean on the featured architectural card
3. Scroll down to the **Orbital Residence Showcase** (GSAP curved gradient arc + opposite clip-path title wipes + `Overview` / `Highlights` tab transition).
4. Scroll to the **Neighborhood Word Drum** (3D cylindrical city switcher with scale-in background photography).

## Step 2 — Filtering Residences (1 min)
1. Use the quick search bar below the hero OR click **Listings** (`/listings`).
2. Demonstrate combining filters:
   - **Location:** `Austin` → narrows to 2 residences
   - **Property Type:** `Penthouse` → narrows to 1 residence (`Solaris Sky Penthouse`)
   - **Price Band:** `Under $1M` → shows clean empty state
   - Click **Reset Filters** → restores all 9 seeded listings
3. Try **Min Price** (`3000000`) and **Sort By** (`Price: Low to High`).

## Step 3 — Detail Page & Photo Gallery (1 min)
1. Open **Solaris Sky Penthouse** (`/listings/solaris-sky-penthouse-austin`).
2. Click **Next photo** and thumbnail tiles to cycle through architectural photography.
3. Click **Fullscreen** to demonstrate the keyboard-accessible lightbox (`ArrowLeft` / `ArrowRight` / `Esc`).
4. Point out the explicit **Demo Listing** tag and illustrative advisor details.

## Step 4 — Simulated Inquiry & Viewing Booking (1.5 min)
1. On **Book Viewing** tab, submit empty to show accessible inline validation errors.
2. Fill name, email, date, time slot (`03:00 PM`), tour format (`Live video`), and guests (`3`).
3. Click **Confirm Simulated Viewing** → note the clearly labeled simulated receipt ID (`HH-BKG-...`).
4. Switch to **Send Inquiry** tab, fill details, and click **Submit Simulated Inquiry** (`HH-INQ-...`).
5. Click **View in My Requests** (`/activity`) to show both records persisted in `localStorage`.

## Step 5 — Reset & Wrap Up (30 sec)
1. Show the bookmark shortlist feature (bookmark any card on `/listings`).
2. Open **Walkthrough** drawer in the header for the live session snapshot.
3. Click **Reset Demo Data** to return cleanly to the initial seeded state for the next meeting.

## Unfinished Integrations (Explicitly Out of Scope for Frontend Demo)
- Real MLS / IDX property feed and live inventory sync
- Backend database & API for inquiries, bookings, and saved shortlists
- Email / SMS notification delivery (SendGrid, Postmark, Twilio)
- Real-time calendar availability & advisor conflict checking
- User authentication, accounts, and CRM lead routing
- Admin dashboard for listing CRUD and tour approval
- Interactive map view (Mapbox / Google Maps) & mortgage calculator
