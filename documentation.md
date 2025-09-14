# Video Call Website Documentation

## Overview
The video call website is a real-time communication platform that allows users to connect with each other via video calls. The application is built using React.js for the frontend and Node.js for the backend, utilizing WebRTC for video calling functionality and Socket.io for real-time communication and user management.

## System Architecture
The system consists of two main components: the frontend and the backend.

### Frontend
The frontend is built using React.js and is responsible for handling the user interface and client-side logic. It uses WebRTC to access the user's media devices (camera and microphone) and establish peer-to-peer connections for video calling.

### Backend
The backend is built using Node.js and Express.js, and it handles server-side logic, user management, and signaling for WebRTC connections. It uses Socket.io to establish real-time communication between connected users.

## Code Explanation

### Frontend (App.js)
The frontend code is contained within the `App.js` file. It handles the following functionality:
- User media access and streaming
- Establishing and managing WebRTC peer connections
- Handling Socket.io events for signaling and user management
- Rendering the user interface for video calls

Key functions and components include:
- `createPeerConnection`: Establishes a new WebRTC peer connection
- `handleSignal`: Handles signaling data received from the backend
- `useEffect` hooks: Manage component lifecycle, media access, and Socket.io event listeners

### Backend (server.js)
The backend code is contained within the `server.js` file. It handles the following functionality:
- User connection and disconnection events
- Matching users for video calls
- Signaling between connected users
- Handling end-call events

Key components include:
- Socket.io event listeners for user connections, disconnections, and signaling
- User matching logic to pair users for video calls

## Usage Instructions
1. Start the backend server by running `node server.js` in the `backend` directory.
2. Start the frontend application by running `npm start` in the `frontend` directory.
3. Open two or more browser tabs to test the video call functionality.
4. Users will be automatically matched for video calls.

## Conversion to PDF
To convert this Markdown file to PDF, you can use a tool like `pandoc`. Run the following command:
```bash
pandoc documentation.md -o documentation.pdf
