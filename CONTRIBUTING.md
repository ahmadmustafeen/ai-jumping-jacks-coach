# Contributing

Thanks for your interest in contributing to AI Fitness Coach!

Contributions of all kinds are welcome, including bug reports, documentation improvements, accessibility fixes, UI enhancements, and improvements to pose detection.

## Before you start

- Check existing issues and pull requests to avoid duplicating work.
- For a substantial change, open an issue first to discuss the proposed approach.
- Keep changes focused and explain why they are useful.
- Do not commit secrets, API keys, personal data, or private camera footage.

## Development setup

1. Fork the repository.
2. Clone your fork.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000` in your browser.

Use a browser that supports camera access and WebAssembly. Camera access is generally available on `localhost`; deployed environments should use HTTPS.

## Making changes

- Follow the existing TypeScript, React, and Tailwind CSS conventions.
- Prefer small, maintainable components and clear function names.
- Keep camera processing local unless a change explicitly requires otherwise.
- Do not introduce analytics, telemetry, uploads, or third-party processing of camera data without clearly documenting what is collected, where it goes, and why.
- Keep MediaPipe runtime files in sync with the installed `@mediapipe/tasks-vision` version.
- Do not replace or redistribute third-party model/runtime assets unless their license and redistribution terms permit it.
- Avoid unrelated formatting or refactoring in a focused pull request.

## Testing

Before submitting a pull request, run:

```bash
npm run build
```

Also test the behavior affected by your change. For camera or pose-detection changes, where possible verify:

- The app loads without runtime errors.
- Camera permission is requested only when the user starts a workout.
- The camera preview and pose overlay remain aligned.
- The repetition counter behaves correctly for valid and invalid movements.
- Stopping a workout stops the camera tracks.
- The interface remains usable on a narrow mobile screen.

If you cannot test a scenario, say so in your pull request.

## Commit and pull request

- Use a clear, descriptive pull request title.
- Explain the problem and the solution.
- Include steps to reproduce and test.
- Add screenshots or a short recording for visual changes, but never include identifiable camera footage without the subject's permission.
- Mention any changes to privacy behavior, dependencies, model assets, or setup instructions.

## Reporting bugs

When opening an issue, include:

- Browser and operating system
- Steps to reproduce
- Expected behavior
- Actual behavior
- Relevant console errors, with private information removed

Do not attach private videos or sensitive personal information. A short description or synthetic test case is preferred.

## Code of conduct

Be respectful, constructive, and welcoming. Harassment, discrimination, personal attacks, and abusive behavior are not acceptable. Maintainers may close contributions or remove content that violates this standard.
