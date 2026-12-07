# Kheewar — Arabic Conversation Virtual World

Kheewar is a front-end prototype for a virtual world where people can practice Arabic conversation through private chibi-style avatars and themed meeting places.

## What's included

- Welcome / sign-up screen with name, Gmail address, password, and confirmation.
- Avatar studio with custom inline SVG characters (Ikhwan and Akhwat). Avatars are drawn on a transparent canvas, not cropped from the supplied white-background reference photos.
- Eight editable outfit colors for the upper clothing.
- Six separate trouser colors for both avatars.
- Six hijab colors for the Akhwat avatar.
- Four hairstyle presets for the Ikhwan avatar; the eyes remain visible with every style.
- Six accessory choices (none, glasses, cap, bag, flower, headphones) and five accessory colors. Accessories are drawn as part of the avatar SVG.
- Live avatar preview that updates immediately when character, upper clothing, trouser color, hijab color, hairstyle, or accessory options change. The Akhwat avatar has a friendly smile and the Ikhwan avatar's fringe is positioned above the eyes.
- Illustrated virtual map with five selectable conversation destinations.
- Room preview with a chat interface, Arabic starter phrases, and a local message composer.
- Pink-and-white interface inspired by the supplied chibi avatar and fantasy map references.
- Profile saved in the current browser's localStorage so the demo can be reopened on the same device.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Deploy to Vercel

1. Create a GitHub repository named `kheewar` (or another name you prefer).
2. Upload the contents of this folder to the repository root. `package.json` and `index.html` must be at the root.
3. Import the repository in Vercel.
4. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`. These settings are also declared in `vercel.json`.
5. Deploy. The visual prototype can run without environment variables; Supabase environment variables are required to activate live room presence, chat, and voice-call signaling.

## Important prototype limitations

This version is a visual and interaction prototype, not yet a production multiplayer application:

- Sign-up does not create a secure server account. The profile name and email are saved only in this browser. The password is validated in the form but is deliberately not stored or sent anywhere.
- Without Supabase environment variables, room chat stays in local preview mode and the app does not fabricate online users.
- Live room presence, broadcast chat, and one-to-one voice calling activate after the Supabase setup described below. Production moderation, account persistence, and stronger abuse controls remain additional deployment tasks.

## Recommended next integration

Connect Supabase (Auth + Postgres + Realtime + Storage) or an equivalent backend to provide secure email authentication, user profiles, avatar inventory, live room presence, and real-time person-to-person messages. Add moderation, reporting, blocking, and privacy controls before opening rooms to the public.

## Project structure

```text
kheewar/
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
├── public/
│   ├── favicon.svg
│   └── images/
│       └── kheewar-world-map.webp
└── src/
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```

### Avatar accessory sizing update
- Cap crown and brim are widened to fit both Ikhwan and Akhwat head silhouettes.
- Ikhwan glasses are lowered slightly; Akhwat glasses retain their previous approved position.
- Ikhwan headphones use a wider headband and larger ear cups; Akhwat headphone sizing remains unchanged.
- Compact avatar previews use a wider SVG viewBox so the enlarged accessories are not clipped.


## Kheewar 3D World Prototype
- Replaced the old map with a custom low-poly 3D-style world illustration.
- Eight clickable destinations: Home, Perpustakaan, Café, Lounge, Plaza, Souq/Market, Garden, and Study Hall.
- Selecting a map marker or destination card updates the selected location; double-clicking a map marker enters it.
- Each destination opens a themed game-like scene with clickable objects. Clicking an object reveals an Arabic phrase, Indonesian meaning, and a button to place the phrase in the chat composer.
- The room chat remains a local prototype. It is not yet connected to other users in real time; a realtime backend such as Supabase is a later integration step.


## Immersive game home (reference-matched)

The world screen uses the supplied 16:9 Kheewar game-home artwork as its full-screen scene. Transparent accessible hit areas make the eight destination plaques clickable, while the left navigation, profile edit, coin/gem shortcuts, notifications, settings, and the large destination button open working prototype panels. The destination selector opens all eight rooms. Each room continues to use the existing interactive vocabulary scene and conversation UI.

The map background is `public/images/kheewar-magical-learning-hub.webp`. The reference artwork contains a sample profile card; the application covers that sample with a native, responsive profile component that displays the signed-in demo user's actual inline-SVG avatar, name, level, XP progress, and edit action. The welcome-page logo uses a matching cream-and-brown embossed game wordmark with crown details. Multiplayer and live currency persistence are not enabled in this frontend prototype.


## Full-map alignment fix

The desktop game home keeps the original map artwork at its native 16:9 aspect ratio.
The image and all transparent destination/menu hit areas now share one centered artboard,
so the browser no longer crops the top and bottom of the map while leaving click targets
behind. Wide screens use a softly blurred map backdrop to fill the side margins.


## 3D welcome branding and native profile card update
- Matched the welcome-page Kheewar logo to the in-game wordmark: cream-gold rounded letters, thick dark outline, crown, and sparkle.
- Removed the small Arabic tagline from the wordmark lockup so the logo reads like the map logo.
- Replaced the fixed sample profile visible in the map artwork with a native responsive profile card.
- The native profile card uses the user's current inline-SVG avatar, name, level, XP bar, and a working edit-avatar button; it no longer displays the sample avatar baked into the artwork.
- Kept all map destinations and their transparent hit areas aligned to the same 16:9 scene.


## World avatar and travel update

- The in-world map character now uses full-body chibi image assets instead of the flat avatar-editor SVG.
- The map sprite switches automatically: Ikhwan selection shows the boy; Akhwat selection shows the hijab girl.
- Clicking a destination label or choosing a place from the destination dialog animates the avatar walking across the map, then opens that destination.
- The same gender-matched 3D-style avatar is shown inside the destination scene and in the small world profile.
- The avatar editor remains available for character selection and appearance settings. The current full-body world sprites use their own default outfit artwork; recoloring those 3D sprites is a later asset-customization step.


## Single-avatar travel fix

- Removed the character baked into the game-home background artwork. The map now contains only the environment and destination artwork.
- The current user's full-body avatar is rendered once by `MapScreen` as the single in-world player sprite.
- Selecting a destination moves that same sprite from its current position to the selected map position; it does not create a second character.
- The profile portrait remains a separate small UI element and is not a second in-world character.


## Preview pembaruan avatar dan perjalanan

Pembaruan ini menghubungkan avatar yang dipilih pada Avatar Studio dengan karakter di peta, kartu profil, dan ruang destinasi. Karakter dunia menggunakan data avatar yang sama, termasuk jenis karakter, warna pakaian, warna celana, hijab atau gaya rambut, serta aksesori.

Peta juga menerima lapisan warna lembut dari palet avatar yang dipilih. Ketika pengguna memilih destinasi, aplikasi menampilkan jalur bertitik, penanda langkah, panel petunjuk perjalanan, dan animasi avatar yang mengikuti titik-titik rute sebelum membuka ruang tujuan.

### Uji sebelum deployment

1. Jalankan `npm install`.
2. Jalankan `npm run dev` untuk memeriksa aplikasi secara lokal.
3. Buat akun atau buka profil yang sudah tersimpan, lalu pilih avatar dan warna yang berbeda.
4. Masuk ke peta dan pastikan avatar utama, avatar profil, serta avatar di ruang tujuan memakai tampilan yang sama.
5. Klik salah satu destinasi dan amati jalur, tiga petunjuk langkah, serta pergerakan karakter.
6. Jalankan `npm run build` sebelum mengunggah isi folder proyek ke repository GitHub.



## Study Hall 3D artwork and destination-only multiplayer

The Study Hall scene now uses a dedicated 3D classroom illustration in `public/images/study-hall-3d.png`, matching the warm, polished game-art direction of the Kheewar home screen. Interactive hotspots sit over real classroom objects rather than displaying large emoji props. The room includes the classroom board, wall clock, teacher desk, student desks, books, stationery, paper plane, backpack, bookshelf, and windows.

### Enable real users in each destination

The frontend uses Supabase Auth and Supabase Realtime. Every destination has a separate channel named `destination:<place-id>`. Presence, chat messages, and voice-call signaling travel only through the active destination channel. Leaving a destination unsubscribes from that channel. The room member list is populated from live presence; the application does not invent sample online users.

1. Create a Supabase project.
2. In Supabase, enable **Anonymous Sign-Ins** under Authentication providers. The current Kheewar prototype still uses its local profile form, while Supabase issues a separate anonymous realtime identity for each browser session.
3. Open the Supabase SQL Editor and run `supabase/realtime-policies.sql`.
4. Copy `.env.example` to `.env` and fill in the Supabase project URL and publishable/anon key:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   ```

5. Install and run the project again:

   ```bash
   npm install
   npm run dev
   ```

6. Add the same two environment variables in Vercel Project Settings > Environment Variables, then redeploy.

### Voice calling

A user can call another user only when both users appear in the same destination's live member list. The prototype uses browser WebRTC audio with Supabase Realtime as the signaling channel. The recipient must accept the incoming call and grant microphone permission. Calls are one-to-one; the room chat and member presence support multiple users.

The included WebRTC configuration uses a public STUN server for initial testing. Some networks and restrictive NAT/firewall environments require a TURN relay server for reliable calls. For production, configure a TURN service and issue short-lived TURN credentials from a server endpoint. Do not place permanent TURN secrets or Supabase service-role keys in `VITE_` variables or browser code.

### Current integration boundaries

- Real-time presence and chat require the Supabase project settings above. Without them, the app explicitly shows preview mode.
- Voice calls use one-to-one WebRTC and require HTTPS (Vercel provides HTTPS), microphone permission, and a working network path between peers.
- The current signup form is still a local prototype. Supabase anonymous auth supplies the realtime identity, not a permanent email/password account. A production release should connect the signup form to Supabase Auth and add profile persistence, blocking/reporting, moderation, rate limits, and destination membership controls.
- The SQL policies permit authenticated app users to use Kheewar destination topics. A production deployment should add stronger authorization, abuse controls, and a TURN relay before opening the rooms publicly.
