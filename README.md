# AI Fitness Coach

A browser-based, AI-powered fitness counter built with Next.js, TypeScript, Tailwind CSS, and MediaPipe Pose Landmarker.

The current prototype uses your device's camera to detect body landmarks and count jumping jacks in real time. Pose estimation and repetition counting are performed in the browser.

## Features

- Live camera preview with pose-landmark overlay
- Real-time jumping-jack repetition counting
- AI coach status and workout controls
- Full-screen, mobile-first interface
- MediaPipe runtime assets can be self-hosted from the app's `public/mediapipe` directory
- No application backend or account is required for the current prototype

## How it works

1. The browser requests camera permission after the user starts a workout.
2. MediaPipe Pose Landmarker processes camera frames in the browser.
3. The jumping-jack detector evaluates pose landmarks and updates the repetition count.
4. The camera stream is stopped when the user stops the workout.

### Privacy

The current implementation is designed to process camera frames locally in the browser. It does not intentionally upload camera footage, pose landmarks, or repetition counts to an application server.

The browser still downloads the website, the pose model, and the MediaPipe runtime assets. Hosting the runtime in `public/mediapipe` avoids fetching those runtime files from jsDelivr. Your hosting provider may still receive normal website request metadata, such as IP address and user-agent information.

This privacy description applies to the current code path. Review any future analytics, third-party scripts, APIs, or integrations before making privacy claims about later versions.

## Tech stack

- [Next.js](https://nextjs.org/)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker)

## Getting started

### Requirements

- Node.js (use a current supported LTS release)
- npm
- A browser with camera access and WebAssembly support

### Install dependencies

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Camera access is generally available on `localhost` during development and on secure HTTPS origins in production. Allow camera permission when prompted.

### Production build

```bash
npm run build
npm run start
```

## Project assets

The app expects these assets to be available:

```text
public/
├── mediapipe/
│   ├── vision_wasm_internal.js
│   ├── vision_wasm_internal.wasm
│   ├── vision_wasm_module_internal.js
│   ├── vision_wasm_module_internal.wasm
│   └── ...other MediaPipe WASM assets
└── models/
    └── pose_landmarker_lite.task
```

The MediaPipe runtime files should match the installed `@mediapipe/tasks-vision` package version. If you upgrade that dependency, copy the matching files from `node_modules/@mediapipe/tasks-vision/wasm/` into `public/mediapipe/` again and test the app.

The pose model file is a separate asset. Before redistributing it in a public repository or deployed application, check the model's applicable license and redistribution terms. The MIT license in this repository applies to this project's original code; it does not automatically relicense third-party dependencies or model assets.

## Contributing

Contributions, bug reports, and suggestions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

For changes involving camera handling, pose detection, or repetition counting, include clear steps to reproduce and test the change. Avoid adding uploads or external processing of camera data without documenting the behavior and its privacy implications.

## License

The original project code is licensed under the MIT License. See [LICENSE](LICENSE).

Third-party libraries, runtime files, and model assets remain subject to their own licenses and terms. See their respective project documentation before redistribution.

## Disclaimer

This project is an experimental fitness tool, not a medical device or a substitute for professional coaching or medical advice. Exercise within your abilities and stop if you experience pain, dizziness, or discomfort.
