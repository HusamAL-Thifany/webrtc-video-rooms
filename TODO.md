# TODO: Add SSL Certificate to VideoCall App

- [x] Generate SSL certificates (key.pem and cert.pem) using mkcert
- [x] Add "dev-https" script to package.json for running server with HTTPS
- [x] Update README.md with HTTPS instructions and security notes
- [x] Test the HTTPS server (server running successfully on https://0.0.0.0:5000)
- [x] Obtain proper SSL certificate from Let's Encrypt for production (instructions provided in README)
- [x] Update server to use Let's Encrypt certificates (instructions provided)
- [x] Configure automatic certificate renewal (instructions provided)

# TODO: Organize Project Code (Modularization and Comments)

- [x] Create server/rooms.js: Implement room management functions (addUser, removeUser, getApprovedUsers, updateRoomList, etc.).
- [x] Create server/socketHandlers.js: Move all socket event handlers (join-room, approve-join, etc.) and attach to io.
- [x] Update server/server.js: Setup Express, HTTP/HTTPS server, Socket.IO, import and use rooms and handlers modules. Add comments.
- [x] Create client/media.js: Functions for local media (startLocalMedia, addVideoBox, removeVideoBox, toggle mic/cam, screen share).
- [x] Create client/webrtc.js: createPeerConnection, WebRTC signaling handlers (offer, answer, ice-candidate, peer-left).
- [x] Create client/ui.js: DOM element selections, event listeners for buttons (join, leave, toggles, sidebar), join requests handling, room users list.
- [x] Create client/chat.js: Chat message sending and receiving handlers.
- [x] Update client/main.js: Socket connection, initialize modules (media, webrtc, ui, chat), main event handlers (join-approved, etc.), auto-join from URL. Add comments.
- [x] Add comprehensive comments throughout all files for clarity (in Arabic and English where appropriate).
- [x] Test the reorganized server: Run `npm start` and check if server starts without errors.
- [x] Test the reorganized client: Join a room, check media, signaling, chat, host controls.
