# TagRep

Do a few. Tag a friend. A small-workout app where every rep moves your crew along one trail.

- No login, no install. Pick a unique username and start. Crew data travels inside the link you share.
- Hosted on AWS Amplify.

## Where data is stored
- In your browser (`localStorage`), so the app keeps working on a weak connection.
- In one DynamoDB table in Mumbai (`ap-south-1`): username, a hash of your secret key, your nickname, your crew's sets, and the time of the last save. No email, phone number or password.
- Only the secret key saved on your phone can read, change or erase your row. The "restore code" carries it to another phone.
- "Erase my data" in the Me tab deletes the row.
- Backend code: `amplify/`. Without it (`npm run dev` on your own computer) the app stays browser-only.
- Run: `npm install`, `npm run dev`. Test: `npm test`.
- The camera counter runs on the device; video is never uploaded. A content security rule blocks requests to other sites, including the library's usage metrics.
- Logic lives in `src/lib/` (link, plan, reps). Screens in `src/screens/`.

## Credits
React, Vite, GSAP, Lucide icons, qrcode-generator, MediaPipe Tasks Vision and its pose model (Google, Apache 2.0). Fonts: Big Shoulders Display and Manrope (SIL Open Font License). Built with Claude Code.
