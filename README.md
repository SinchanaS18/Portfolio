# Sinchana S — Interactive Portfolio & 30s Project Reels

A **zero-build**, dark-cinema interactive software engineering portfolio — **just double-click `index.html` to open it instantly!** No `npm install`, no server, and no build step required.

## Signature Features
- **Interactive Proof Vault (`#vault`)** — Click **LeetCode 100 Days Badge**, **Hack VVCE CTF (1st Place)**, **EKAIVA CTF (1st Place)**, **24-Hour Hackathon**, **6-Hour Hackathon**, or **Persona+ Club Coordinator** to display the photo inside an illuminated full-screen Photo Stage with:
  - **Polaroid / Cinema frame toggle**
  - **Zoom toggle**
  - **Previous / Next arrows & keyboard shortcuts (`←`, `→`, `ESC`)**
  - **Upload My Real Photo** button (instant live preview saved in browser `localStorage`)
- **30-Second Cinematic Project Reels (`#/project/:slug`)** — Click **any project title** (`SafeRoute AI`, `AI-Driven Multi-Cloud Security Intelligence`, `AGRIBUZZ`, `FusionX`) to redirect to its dedicated theater page that auto-plays a **30-second, 6-chapter showcase**:
  1. `00–05s` Cold Open & Metrics
  2. `05–10s` The Problem
  3. `10–15s` Interactive Architecture Flow
  4. `15–20s` Key Features
  5. `20–25s` Tools & Tech Stack
  6. `25–30s` Impact & Next Frame
  Includes Play/Pause, Replay, chapter scrubbing, speed toggle (`1x / 1.5x / 2x`), and soft opt-in chapter chimes.
- **Quick Jump Launcher (`Ctrl+K` / `⌘K`)** — Search and jump straight to any 30s project reel, achievement photo proof, or copy email.

## How to Open
1. Simply double-click [index.html](index.html) to open it in Chrome, Edge, or any modern browser!
2. Or deploy directly by dragging the folder onto **Netlify Drop**, **Vercel**, or **GitHub Pages** — zero build config needed.

## Customize Your Real Links & Photos
Open [assets/data.js](assets/data.js) to update:
- Your exact **LinkedIn** & **GitHub** URLs (profile + each project repository)
- Drop your real photos into `images/` with matching names:
  - `images/leetcode-100days.jpg`
  - `images/ctf-hackvvce.jpg`
  - `images/ctf-ekaiva.jpg`
  - `images/hackathon-24h.jpg`
  - `images/hackathon-6h.jpg`
  - `images/personaplus-club.jpg`
  - `images/saferoute-hero.jpg`
  - `images/multicloud-hero.jpg`
  - `images/agribuzz-hero.jpg`
  - `images/fusionx-hero.jpg`
