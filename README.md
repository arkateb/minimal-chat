# Minimal Chat (PWA)

Minimal multi-provider AI chat. Keys and chats are stored only in this browser (localStorage).
Providers: Runcrate (default), DeepSeek, OpenAI, Google Gemini (OpenAI-compatible), OpenRouter, any custom OpenAI-compatible endpoint.

## Host on GitHub Pages
1. Create a public repo (e.g. `chat`), upload all files of this folder to the repo root.
2. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Open `https://<user>.github.io/chat/` in Chrome on Android → menu → "Install app".

All paths are relative, so it works under any sub-path.

## Phase 2: APK with Capacitor
```
npm init -y && npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Minimal Chat" com.ario.minimalchat --web-dir=www
mkdir www && cp *.html *.js *.css *.webmanifest *.png www/
npx cap add android && npx cap sync && npx cap open android   # build APK in Android Studio
```
Origin becomes https://localhost; the app code needs no change.
To bypass CORS for the Runcrate balance endpoint, add to capacitor.config: `plugins: { CapacitorHttp: { enabled: true } }` (patches fetch with native HTTP).

## Files
- index.html, styles.css — UI
- app.js — providers, settings, chats, streaming (SSE)
- md.js — tiny safe markdown renderer
- sw.js, manifest.webmanifest, *.png — PWA
