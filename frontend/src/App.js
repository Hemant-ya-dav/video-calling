import React, { useState, useEffect } from 'react';
import './App.css';
import io from 'socket.io-client';

const socket = io.connect('http://localhost:3000');

function App() {
  const [userId, setUserId] = useState('');
  const [stream, setStream] = useState(null);
  const [peerConnection, setPeerConnection] = useState(null);
  const [otherUserId, setOtherUserId] = useState(null);
  const [shouldCreatePeerConnection, setShouldCreatePeerConnection] = useState(null);
  const localVideoRef = React.createRef();
  const remoteVideoRef = React.createRef();

  useEffect(() => {
    console.log('Component mounted');
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((localStream) => {
        console.log('Got local stream', localStream);
        setStream(localStream);
      })
      .catch((err) => console.error('Failed to get local stream', err));

    socket.on('matched', (otherUser) => {
      console.log('Matched with user', otherUser);
      setOtherUserId(otherUser);
      setShouldCreatePeerConnection(otherUser);
    });

    socket.on('signal', (data) => {
      if (data.signal) {
        handleSignal(data.signal, data.userToSignal);
      }
    });

    socket.on('user-disconnected', () => {
      console.log('User disconnected');
      setOtherUserId(null);
      if (peerConnection) {
        peerConnection.close();
        setPeerConnection(null);
      }
    });

    socket.on('end-call', () => {
      console.log('Call ended');
      setOtherUserId(null);
      if (peerConnection) {
        peerConnection.close();
        setPeerConnection(null);
      }
    });

    socket.emit('new-user');

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (shouldCreatePeerConnection && stream) {
      createPeerConnection(shouldCreatePeerConnection);
      setShouldCreatePeerConnection(null);
    }
  }, [stream, shouldCreatePeerConnection]);

  const createPeerConnection = (otherUserId) => {
    if (!stream) {
      console.log('No stream available for peer connection');
      return;
    }

    const pc = new RTCPeerConnection();
    setPeerConnection(pc);

    stream.getTracks().forEach((track) => {
      pc.addTrack(track, stream);
    });

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('signal', {
          userToSignal: otherUserId,
          signal: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
        console.log('Set remote video srcObject');
      } else {
        console.log('Remote video element not found');
      }
    };

    pc.onnegotiationneeded = async () => {
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('signal', {
          userToSignal: otherUserId,
          signal: pc.localDescription,
        });
      } catch (err) {
        console.error('Failed to create offer', err);
      }
    };

    console.log('Peer connection created');
  };

  const handleSignal = (signal, userToSignal) => {
    if (!peerConnection) {
      console.log('No peer connection available, ignoring signal');
      return;
    }

    const pc = peerConnection;
    if (signal.type === 'offer') {
      pc.setRemoteDescription(signal).then(() => {
        return pc.createAnswer();
      }).then((answer) => {
        return pc.setLocalDescription(answer);
      }).then(() => {
        socket.emit('signal', {
          userToSignal,
          signal: pc.localDescription,
        });
      });
    } else if (signal.type === 'answer') {
      pc.setRemoteDescription(signal);
    } else if (signal.candidate) {
      pc.addIceCandidate(signal).catch((err) => {
        console.error('Failed to add ICE candidate', err);
      });
    }
  };

  useEffect(() => {
    if (localVideoRef.current && stream) {
      localVideoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="App">
      <h1>Video Call App</h1>
      <video
        ref={localVideoRef}
        id="local-video"
        autoPlay={true}
        playsInline={true}
        muted={true}
        style={{ width: '300px', height: '200px', border: '1px solid red' }}
      />
      {otherUserId && (
        <video
          ref={remoteVideoRef}
          id="remote-video"
          autoPlay={true}
          playsInline={true}
          style={{ width: '300px', height: '200px' }}
        />
      )}
      {!otherUserId && <p>No remote user connected</p>}
    </div>
  );
}

export default App;
