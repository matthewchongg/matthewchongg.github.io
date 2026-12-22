# Matthew Chong — Personal Portfolio

<p>
  <a href="https://matthewchongg.github.io"><strong>matthewchongg.github.io →</strong></a>
</p>

[![Deploy to GitHub Pages](https://github.com/matthewchongg/matthewchongg.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/matthewchongg/matthewchongg.github.io/actions/workflows/deploy.yml)
![React](https://img.shields.io/badge/React_18-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)

Source repository for my personal portfolio website. I'm **Matthew Chong**, a Data Science & Artificial Intelligence undergraduate at **The Hong Kong Polytechnic University (HKPolyU)** interested in intelligent hardware, robotics, autonomous systems, and software architecture.

---

## Highlights

- **Interactive 3D Robotic Arm** — Real-time analytical 2-link inverse kinematics (`θ1`, `θ2`), smooth 3D base turret yaw, and a cursor-tracking mechanical claw paired with a live telemetry HUD.
- **Physics Playground (`PHY-01`)** — Grab, squish, and toss the interactive block on the workspace floor, or tap the 3D red reset button to trigger a 64-voxel (`4×4×4`) pixel-reset animation.
- **Automatic 2D Fallback** — Detects WebGL support and gracefully switches to a vector HUD fallback (`?webgl=0` to preview) behind a React error boundary.
- **Projects Showcase** — Infinite-loop project deck featuring an articulated overhead clamp on hover and detailed specification modals.
- **Production Hardening** — Strict Content Security Policy (CSP) injected at build time, input/URL sanitization, SEO & Open Graph metadata, and automated deployment via GitHub Actions.

---

## Featured Projects

| Code | Project | Description | Links |
| :--- | :--- | :--- | :--- |
| `GA-01` | **LoopDay** | Google Workspace Add-on using Gemini AI to parse coursework deadlines & class updates from Gmail into Google Calendar. | [Live](https://matthewchongg.github.io/loopday/) · [Repo](https://github.com/matthewchongg/loopday) |
| `GR-01` | **Friendly-Feud** | Real-time multiplayer Family Feud recreation with flip-boards, buzzer lockout arbitration, and a host control deck. | [Live](https://matthewchongg.github.io/friendly-feud/) · [Repo](https://github.com/matthewchongg/friendly-feud) |

---

## Tech Stack

- **Core**: React 18, TypeScript, Vite
- **3D & Motion**: Three.js, React Three Fiber, Drei, Framer Motion
- **Styling**: Tailwind CSS
- **Deployment**: GitHub Actions → GitHub Pages

---

## Contact

- **Website**: [matthewchongg.github.io](https://matthewchongg.github.io)
- **GitHub**: [@matthewchongg](https://github.com/matthewchongg)
- **Email**: [matthew.chong.dev@gmail.com](mailto:matthew.chong.dev@gmail.com)
