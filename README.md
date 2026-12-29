# Ghar Chhupan

Friends ke saath ek original 3D Japanese home mein ghoomo. Room code share karke 2–5 players tak khel sakte hain. Har room mein five original character slots unique hote hain; server duplicate selection reject karta hai. Characters are procedurally modelled original anime chibis, including a friendly blue helper robot. They are not official Doraemon franchise models.

## Local play

Requires Node.js 18+.

```sh
npm install
npm run server
```

In a second terminal run `npm run client` and open `http://localhost:5173`. Controls: click the scene to capture the mouse, WASD or arrow keys to move, mouse to rotate the view and face (up/down and full horizontal turn), `V` to toggle first/third-person view (`1` first person, `3` third person), `E` to slide a nearby door, Shift to sprint, Space to jump, Esc to pause/release the mouse. Select Solo to play against a house-aware bot that moves at normal player speed. Create a room and share its 5-character code with friends on the same server.

## Deploy

The Vercel project serves the Vite client. The Socket.IO room server must run on a persistent Node host (for example Render); Vercel serverless functions do not keep WebSocket connections alive. Deploy this repository's `server/index.js` as a Node web service with start command `npm start`, then set:

- `PORT`: supplied by the Node host
- `CLIENT_ORIGIN`: Vercel production URL (optional; defaults to permissive CORS)
- Vercel environment variable `VITE_SERVER_URL`: public URL of the Node service, including `https://`

Import the repository into Vercel after the persistent server is live. Build command is `npm run build`, output directory is `dist`, and root directory is the repository root. `vercel.json` includes these settings. Without `VITE_SERVER_URL`, the client connects to its own origin, which is only suitable when one Node server serves both client and Socket.IO.

## Prototype status

The ZIP supplied a multiplayer movement prototype with a simple Japanese house. This release adds character selection with unique server-side slots, a responsive lobby, seeker/hider roles, 90-second rounds, a randomly selected seeker each round, hider-only household object disguises (F to cycle/transform, R to restore), proximity tagging, and automatic next-round rotation. The house now has a two-storey suburban Japanese silhouette with intersecting red gable roofs, an upstairs window wing, a road and utility poles, a front gate, garden planting, ponds, and a tall solid boundary wall. Its ground floor keeps the furnished Japanese family rooms, shoji screens, and sliding doors. Solo mode adds a house-aware bot at normal player speed. Arrow keys work alongside WASD. `1` and `3` switch first/third person, while `4` shows an isometric house overview and `V` cycles the camera. Internet photo references are listed in [ART_REFERENCES.md](ART_REFERENCES.md); the game geometry and textures are generated in Three.js. Touch controls, sound, rematch, and expanded game rules are future work.

Run the existing room tests with `npm test`.



## Original 3D character cast

Five custom procedural chibi avatars are built from Three.js geometry: Blue Helper Bot, Bookish Kid, Gentle Friend, Strong Pal, and Clever Pal. These are original designs rather than official franchise character replicas.
