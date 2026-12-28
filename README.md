# Ghar Chhupan

Friends ke saath ek original 3D Japanese home mein ghoomo. Room code share karke 1–5 players tak khel sakte hain. Har room mein Doremon, Nobita, Shizuka, Gian aur Suneo character slots unique hote hain; server duplicate selection reject karta hai. 3D character designs is project ke original chibi placeholders hain.

## Local play

Requires Node.js 18+.

```sh
npm install
npm run server
```

In a second terminal run `npm run client` and open `http://localhost:5173`. Controls: click the scene to capture the mouse, WASD to move, mouse to look, Shift to sprint, Space to jump, Esc to pause/release the mouse. Create a room and share its 5-character code with friends on the same server.

## Deploy

The Vercel project serves the Vite client. The Socket.IO room server must run on a persistent Node host (for example Render); Vercel serverless functions do not keep WebSocket connections alive. Deploy this repository's `server/index.js` as a Node web service with start command `npm start`, then set:

- `PORT`: supplied by the Node host
- `CLIENT_ORIGIN`: Vercel production URL (optional; defaults to permissive CORS)
- Vercel environment variable `VITE_SERVER_URL`: public URL of the Node service, including `https://`

Import the repository into Vercel after the persistent server is live. Build command is `npm run build`, output directory is `dist`, and root directory is the repository root. `vercel.json` includes these settings. Without `VITE_SERVER_URL`, the client connects to its own origin, which is only suitable when one Node server serves both client and Socket.IO.

## Prototype status

The ZIP supplied a multiplayer movement and Japanese-house prototype. This release adds character selection with unique server-side slots, a responsive lobby, seeker/hider roles, a 90-second round, proximity catching, and win state messages. Touch controls, sound, rematch, and expanded game rules are future work.

Run the existing room tests with `npm test`.

