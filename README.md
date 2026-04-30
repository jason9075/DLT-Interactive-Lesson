# DLT Interactive Lesson

An interactive Three.js lesson for understanding Direct Linear Transform (DLT), from 3D-2D correspondences to the projection matrix `P`, and from `P` back to camera intrinsics and extrinsics.

## Live Demo

https://jason9075.github.io/DLT-Interactive-Lesson/

## Features

- Interactive lesson steps explaining the DLT pipeline
- 3D scene with control points, camera, image plane, and projected image points
- Adjustable control-point count, image noise, and image-plane distance
- Visual explanation of matrix construction, SVD, and projection geometry
- Bilingual interface in English and Traditional Chinese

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

- `index.html` — page shell, styles, and UI layout
- `src/main.js` — Three.js scene, lesson content, and interaction logic
- `Justfile` — local development commands
- `flake.nix` — Nix development environment

## License

MIT. See [LICENSE](./LICENSE).
