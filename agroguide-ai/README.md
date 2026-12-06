# AgroGuide AI – multilingual, voice-first learning platform for farmers

Run:
```bash
npm install
cp .env.example .env      # add ANTHROPIC_API_KEY (chatbot, plant-disease photo, diary AI, translation)
npm start                 # http://localhost:8085
npm test                  # API end-to-end test (server must be running; BASE=http://localhost:8085)
```
**Admin panel:** login `Admin@gmail.com` / `Admin@123`. **Public deployment:** see `DEPLOY.md`.

Expert demo logins (change `EXPERT_PASSWORD`): `expert1@agroguide.in` / `Expert@123`, `expert2@agroguide.in`.
Voice needs HTTPS or localhost, and Chrome/Edge for speech recognition (other browsers can use `OPENAI_API_KEY` Whisper fallback).

## What is implemented (matches your spec)
| Requirement | Where |
|---|---|
| Sign-up with how-to video (left, all languages) + form (name, mobile, email, place, state, country, language, password) | `public/js/pages/auth.js`, `POST /api/auth/signup` |
| Personal QR generated at signup; login with **QR + password**, or mobile/email + password | `/api/auth/login`, QR scan by camera or image upload (html5-qrcode) |
| Home: app-tour video, 3 section cards with speaker, search with voice | `pages/home.js` |
| Initial assessment: 10 traditional + 10 modern MCQ; read-aloud, tap or **voice answer (record + speech-to-text + translation)** | `pages/assess.js`, `voice.js` |
| Agent analysis → trad strong/modern weak ⇒ IT videos; modern strong/trad weak ⇒ Agriculture videos; both strong ⇒ Precautions (both weak ⇒ Agriculture then IT) | `server/ai/agents.js` |
| Video tracking, alerts when incomplete, quiz (10 MCQ) after each video, pass ≥70 % unlocks next | `/api/progress/*`, `/api/alerts` |
| Low score → audio "watch again" → 2nd fail → farmer chooses rewatch or expert → 3rd fail → human expert video call (Jitsi) → quiz again; farmer may call expert at any time | `agents.assessVideo`, `agents.escalate`, `pages/misc.js` |
| Agriculture / IT in Agriculture / Precautions sections, topic content, videos, speaker on every section | `server/data/content.js`, `pages/section.js` |
| AI chatbot on every page: text, voice, photo, plant-disease diagnosis | `chatbot.js`, `/api/chat`, `/api/disease` |
| Loans & Schemes with apply steps, documents, official links, voice, application tracker | `pages/schemes.js` |
| Farm diary (type/voice), weather + rain/sun/heat alerts (Open-Meteo), AI next-step suggestions | `pages/farm.js` |
| Community: WhatsApp invite link + in-app Q&A board with translation | `pages/community.js` |
| Offline videos: download per video/section; plays without internet (IndexedDB + service worker) | `offline.js`, `sw.js`, `pages/misc.js` |
| 10 Indian languages (UI, content, quizzes, voice) | `i18n.js`, `ai/translate.js` |
| Multi-agent engine from the deck (Skill Profiling, Gap Analysis, Learning Path, Content Curation, Assessment & Progress, Mentor/Expert, Analytics + A2A trace) | `server/ai/agents.js`; analytics on Expert Desk |

## Before going live (important)
1. **Real videos**: every lesson plays as a narrated lesson in the farmer's language. To use real recorded videos per language, fill `sources` in `server/data/videos.js`, e.g. `{ ta: {type:'youtube', id:'…'}, en: {type:'mp4', url:'/videos/soil_en.mp4'} }` (put mp4 files in `public/videos/`). Completion tracking works for all three types.
2. **Translations**: with `ANTHROPIC_API_KEY` or `GOOGLE_API_KEY` content is translated once per string and cached in `storage/translations.json`. English, Tamil and Hindi UI text is hand written; other UI languages are machine translated – have a native speaker review them. Without any key a free dev-only endpoint is tried.
3. **Voice**: browser voices are used first; if a language has no voice installed the server `/api/tts` is used (set `GOOGLE_API_KEY` for Cloud TTS).
4. **Database**: `server/db.js` is a JSON-file store for single-server pilots; swap for PostgreSQL/MongoDB for production.
5. Set a strong `JWT_SECRET`, `WHATSAPP_COMMUNITY_URL`, `EXPERT_PHONE`, change expert passwords, serve over HTTPS. Add real SMS/email OTP if you need verified numbers (not included).
6. Scheme details (amounts, premiums) are summaries – verify against the official portals regularly.
