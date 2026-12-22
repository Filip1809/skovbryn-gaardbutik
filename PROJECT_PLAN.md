# Skovbryn Gårdbutik — 3-Phase Project Plan

A realistic Danish showcase website for **Skovbryn Gårdbutik** (Skanderborg, run by Søren & Line Møller) — a family-run organic farm shop and direct grass-fed Angus beef producer. Built with plain HTML, CSS, and minimal vanilla JS (no frameworks, no build step), ready for GitHub Pages.

## Business Model Context
- No heavy webshop or online card checkout: beef boxes are priced by actual slaughter weight.
- Customers reserve beef boxes for upcoming slaughters or join the slaughter list, and pay via MobilePay on pickup.
- Everyday self-service farm shop (*stalddørssalg*) open daily 07–18 with MobilePay.

---

## 3-Phase Roadmap

### Phase 1 — Visual Design, Structure & Danish Copy (Current)
- Initialize Git repository (`main` branch), `.gitignore`, and `PROJECT_PLAN.md`.
- Add 5 local Nordic farm and product photos under `images/` with CSS/JS fallbacks.
- Build responsive, light Nordic layout in `index.html` and `styles.css` with authentic Danish copy.
- Add semantic IDs and `data-*` attributes on the announcement bar, opening hours, 3 meat boxes, FAQ items, reservation form, and demo admin button so Phase 2 hooks in cleanly.
- Minimal inline/vanilla JS only for opening/closing the mobile navigation drawer.

### Phase 2 — Vanilla JS Interactivity (`app.js`)
- 1-click meat box reservation pre-filling the reservation form and scrolling smoothly to `#reserver`.
- Dual-tab **Reservér kødkasse / Skriv på slagtelisten** form with validation and realistic Danish confirmation states.
- Interactive FAQ accordion with accessible `aria-expanded` toggles.
- Open **Demo Admin Panel** (`#open-demo-admin`) backed by `localStorage` so visitors can live-edit slaughter dates, opening hours, product prices, and availability statuses.

### Phase 3 — Polish, Mobile Audit & Deployment
- Final Danish copy and accessibility polish.
- Mobile & tablet responsive audit across viewports.
- Final commit, push to GitHub, and publish via GitHub Pages.

---

## Git & Conventional Commits Workflow

Use `main` as the default branch and small Conventional Commits per milestone:

- **Phase 1:**
  - `chore: initialize project structure and 3-phase roadmap`
  - `assets: add local Nordic farm and product images`
  - `feat(phase-1): build responsive Nordic farm shop layout and Danish copy`
- **Phase 2:**
  - `feat(phase-2): add interactive reservation form, FAQ accordion, and demo admin panel`
- **Phase 3:**
  - `chore(phase-3): polish copy, mobile audit, and prepare GitHub Pages deployment`
