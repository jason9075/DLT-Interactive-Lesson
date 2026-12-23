# DLT Interactive Lesson

An interactive Three.js lesson for understanding Direct Linear Transform (DLT), from 3D-2D correspondences to the projection matrix `P`, and from `P` back to camera intrinsics and extrinsics.

## Live Demo

https://jason9075.github.io/DLT-Interactive-Lesson/

## Features

- Eight short steps, each with one key idea, one hands-on task and one quick check
- One little house used throughout: the same corners appear in the 3D scene, the photo and the numbers
- A real normalised DLT solver running in the browser, so every matrix, singular value and camera is computed live
- Experiments for too few points, pixel noise, focal length, matrix scale and near-coplanar points
- Hover any underlined term for a plain explanation
- Bilingual interface in Traditional Chinese and English; link to a step with `#1` to `#8`

## Local Development

This project is a static web app served directly from the repository root.

### With Nix

```bash
nix develop
just dev
```

### Available commands

- `just dev` starts the local server on port `8080`
- `just refresh` touches `index.html` to trigger a reload
- `just check` prints installed tool versions

## Project Structure

- `index.html` — page shell
- `src/styles.css` — layout and visual design
- `src/content.js` — lesson text in both languages
- `src/main.js` — state, step logic, and interactions
- `src/scene.js` — Three.js scene
- `src/panels.js` — photo, matrices, tables, and singular value chart
- `src/dlt.js` — DLT, SVD, and camera decomposition (no dependencies)
- `src/house.js` — house geometry and control points
- `src/noise.js` — repeatable measurement noise
- `Justfile` — local development commands
- `flake.nix` — Nix development environment

## License

MIT. See [LICENSE](./LICENSE).
