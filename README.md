# Office Imposter

Online social deduction in the office for 2 to 8 mates, plus workmate bots. Someone on the floor is The Imposter: get your jobs done and work out who before they take the whole office out. Play it at **https://workmateshq.github.io/office-imposter/** or jump straight into the shared room at **https://workmateshq.github.io/office-imposter/mate**.

All the art here is original and drawn in code.

- **2 to 8 real players, 15 workmates in the office**: empty desks are filled with workmate bots. There is always **1 Imposter**. With 4 or more real players it's one of you; with fewer, it's one of the bots (the role screen says so).
- **Workmates** do office jobs at the glowing terminals, report bodies and ring the bell for an all-hands. The office wins when every job is done (the green bar at the top) or when The Imposter is let go.
- **The Imposter** takes people out (with a cooldown), crawls between connected air-con ducts, and sabotages the office. A **power cut** shrinks everyone's vision until someone flips the breakers at the fuse box in IT. **Server overheat** starts a countdown: someone has to stand at the cooling panel in the Server Room before it hits zero. The Imposter wins when only 1 workmate is left, or when the servers overheat.
- **All-hands meetings happen on your own voice call** (Discord, FaceTime, whatever you use). There's no chat, and your job list is hidden while you vote: report a body or ring the brass bell on the Boardroom table (1 per player), discuss for 15 seconds, then vote within 30. Votes are shown once everyone has voted or time runs out. The most votes gets let go (ties and skips let no one go), and they walk out with their box of desk stuff while the screen says whether they were The Imposter.
- **Ghosts**: dead players (and dead bots) float through walls and keep doing their jobs, so the office can still win on jobs. Only ghosts can see other ghosts.
- **Bots** walk the office doing their jobs, report bodies they find, and vote like people. They remember who they saw around, so after a kill they suspect whoever was hanging around the victim (or standing over a body), and anyone they see strike or use a duct is caught red-handed. In a vote, eyewitnesses speak up first; the rest wait to see which way the room leans and pile on to the front runner (including your votes), follow their hunch, or skip. A bot Imposter hunts workmates, waits until nobody's watching to strike, votes with the crowd to blend in, and cuts the power or overheats the servers.
- **Join mid-round**: a new player takes over a bot's desk (its name, colour, jobs and spot in the office) and carries on. If someone leaves mid-round, a bot takes over their desk, even if they were The Imposter.
- **Office jobs**: patch the network, untangle cables, fix the phone lines, clock in (slide your time card, not too fast, not too slow), send the report, back up files, print the slides, close pop-ups, swat flies off the cake, refill the coffee, water the plants, shred files, fix the printer, reboot the Wi-Fi, empty the bins, refill the water cooler, and flip the breakers after a power cut.
- **The office**: Reception, Kitchen, Boardroom, Corner Office, Print Room, IT, Open Plan, HR, Break Room, Server Room, Mail Room, Archives, Wellness Room and Storeroom, joined by hallways.
- **Controls**: WASD or arrow keys to move (or drag on the floor on touch screens), hold **Shift** to run at double speed. **E** use, **R** report, **Q** kill, **V** duct, **F** sabotage, **M** map, **Esc** close. Every action also has an on-screen button.
- **Names**: everyone gets a unique 4 to 5 letter name and their own colour when they join (player 1 is mint).
- **Room codes**: create a room and share the 4-letter code (e.g. `WFTF`) or the invite link.
- **Link rooms**: share a link like https://workmateshq.github.io/office-imposter/mate and nobody needs a code. The first person to open it hosts and everyone else joins. If the host leaves, the next player takes over hosting, so the room stays open while anyone is in it. If whoever holds the room can't be reached, everyone moves on to the same backup room automatically and still sees the room by its usual name. Any 2 to 16 letters, numbers or dashes work as a room name.
- **Embedding for many groups**: an app that embeds the game can give each group its own private room by passing its own session id: `https://workmateshq.github.io/office-imposter/?group=<session id>`. Everyone with the same id lands in the same room, different ids never meet, and ids can be any length or characters (they're hashed into a 4-letter room code). Plain `/mate` stays one shared room.
- **Sound**: "Deep Work" ([`public/assets/sounds/`](public/assets/sounds/)) plays quietly on loop through each round, crossfading into itself at the end so the loop is seamless, and fades out at game over. Sound effects are synthesized with Web Audio: soft sine tones and glassy chimes in a long reverb, swells and rushes of air (kills, meeting bells, job chimes, sabotage warnings, overheat pings, ducts, people being let go). Music and sound-effect buttons at the top right turn each on or off; your choice is remembered on your device and only affects you.

## How it works

There is no game server. Office Imposter is peer-to-peer, so it runs on any static host, including GitHub Pages.

- The **host's browser** runs the game engine ([`public/engine.js`](public/engine.js)) at 20 ticks a second: movement and walls, kills, ducts, sabotage, meetings, votes, the bots and the win checks. Other players only send which keys they're holding and what they want to do (use, report, kill, vote...), and the host checks every action (range, cooldowns, role) before applying it.
- Each player's role, tasks and cooldowns are sent privately to that player only. Everyone else just sees workmates.
- The office floor plan, job stations, ducts and bot pathfinding live in [`public/map.js`](public/map.js), shared by the engine, the renderer and the tests.
- Players connect to the host over WebRTC using [PeerJS](https://peerjs.com/) ([`public/net.js`](public/net.js)). PeerJS's free cloud server only introduces players to each other; game traffic goes directly between browsers.
- Some browser pairs and networks can't connect directly (e.g. phones on mobile data, strict work networks). For those, add a free relay (TURN) server: sign up at [Metered Open Relay](https://www.metered.ca/tools/openrelay/) and paste your credentials URL into `turnCredentialsUrl` in [`public/config.js`](public/config.js).

## Run locally

```bash
npm install
npm start
```

Open http://localhost:3000 (or http://localhost:3000/mate for the link room). Create a room in one browser window and join with the code from another window or device. An internet connection is still needed to reach the PeerJS service. Add `?debug` (e.g. http://localhost:3000/?debug) to start a round on your own with just bots.

## Test

```bash
npm test
```

## Deploy

Every push to `main` runs the tests and publishes the `public/` folder to GitHub Pages ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)).

## Assets

Everything is drawn in code and the sound effects are synthesized; the background music is in `public/assets/sounds/`. The lobby logo is `public/assets/image/logo.svg`; see [`public/assets/README.md`](public/assets/README.md).
