# Todos Desktop PWA
No login, no backend, no paid services. Tasks are stored in localStorage in the current browser profile. Clearing site data deletes tasks. No cross-device sync.

## Run
Install Node.js 20+, then `npm install`, `npm run dev`. Open http://localhost:3000. For production test use `npm run build` and `npm start`.

## Deploy
Push this folder to GitHub, import it in Vercel as a Next.js project on Hobby for personal use. No environment variables. Open the deployed HTTPS URL in Edge or Chrome and use Install app. Click Enable reminder sound once each session and allow notifications if desired.

## Reminders
The running page checks due reminders every second; browser throttling may delay checks. A popup repeats a synthesized tone after audio has been enabled. Dismiss cancels that reminder, snooze reschedules it, completion cancels it. Closed/terminated apps cannot schedule alerts; missed reminders appear when reopened. Offline cache is best effort after visiting the app online. This version does not implement server push or cloud scheduling.
