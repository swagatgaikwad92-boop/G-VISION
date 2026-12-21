# G-VISION

A phone-first spatial workspace prototype for Android. Designed to be hosted as a static site on GitHub Pages.

## What build 0.1 includes
- Camera Space: rear-camera background with floating glass UI panels.
- Touch drag: move panels around the screen.
- Add / reset / close panels.
- Optional hand tracking: MediaPipe Hand Landmarker detects a thumb-index pinch and lets you move a panel.
- Room AR: optional WebXR immersive AR session using ARCore in compatible Android Chrome browsers. It renders three floating 3D panels in front of the tracked device.

## Important distinction
Camera Space is a camera-backed overlay, not true world-anchored AR. Room AR is the actual WebXR/ARCore path. Browser/device support is checked at runtime; if it is unavailable, Camera Space still works.

## Deploy from your phone
1. Create a public GitHub repository named `g-vision` (or any name you like).
2. Upload `index.html` and this `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site. Open the HTTPS URL in Chrome on your Vivo V25.

## Device setup
- Use Chrome for Android.
- Allow camera permission when prompted.
- For Room AR, install/update **Google Play Services for AR** and ensure it is enabled.
- Open the site over HTTPS. WebXR requires a secure context.
- If Room AR is unavailable, use Camera Space and touch controls.

## Hand control
Tap **Enable hand control**. Allow camera access. Hold your hand in view of the active camera (normally the rear camera while viewing your room), pinch thumb and index finger, and move your hand to drag a panel. Hand tracking is optional and may be slower on some devices. Touch drag always remains available.

## Privacy
The app requests camera access only after you tap the start/control buttons. Camera streams are processed in the browser; this project contains no upload endpoint and does not send camera footage to a server. MediaPipe's model and runtime are downloaded from their public CDNs when hand control is enabled.

## Current limitations
- YouTube and Spotify buttons open their websites; they do not embed unrestricted playback in floating panels.
- Camera Space panels are screen overlays and do not stay fixed to physical room surfaces.
- Room AR currently places a simple 3D dashboard in front of the phone. It does not yet include persistent anchors, occlusion, room mapping, or real hand tracking inside the WebXR session.
- Mobile browser support and performance vary. This is an experimental prototype, not an operating-system replacement.

## Architecture
- `index.html`: app UI, camera access, touch interactions, MediaPipe hand tracking, and WebXR renderer.
- Three.js: renders the optional immersive AR dashboard.
- MediaPipe Tasks Vision: optional hand landmark detection.
- GitHub Pages: static HTTPS hosting.
