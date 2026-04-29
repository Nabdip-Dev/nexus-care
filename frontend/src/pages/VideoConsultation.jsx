// src/pages/VideoConsultation.jsx - Complete working version
import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Video, Mic, MicOff, VideoOff, PhoneOff, MessageSquare, Users, Share2, Settings, Maximize2, Minimize2 } from 'lucide-react';
import io from 'socket.io-client';
import Peer from 'simple-peer';
import axios from 'axios';
import toast from 'react-hot-toast';

const VideoConsultation = () => {
  const { appointmentId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [socket, setSocket] = useState(null);
  const [stream, setStream] = useState(null);
  const [peers, setPeers] = useState([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [appointment, setAppointment] = useState(null);
  const [callDuration, setCallDuration] = useState(0);
  const [isConnecting, setIsConnecting] = useState(true);
  
  const userVideoRef = useRef();
  const peersRef = useRef([]);
  const containerRef = useRef();
  const timerRef = useRef();

  useEffect(() => {
    fetchAppointmentDetails();
    initializeCall();
    
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  // Timer for call duration
  useEffect(() => {
    if (!isConnecting && appointment?.status === 'confirmed') {
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isConnecting, appointment]);

  const fetchAppointmentDetails = async () => {
    try {
      const response = await axios.get(`/api/appointments/${appointmentId}`);
      setAppointment(response.data);
    } catch (error) {
      console.error('Error fetching appointment:', error);
      toast.error('Failed to load appointment details');
    }
  };

  const initializeCall = async () => {
    const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
    setSocket(newSocket);
    
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      setStream(mediaStream);
      if (userVideoRef.current) {
        userVideoRef.current.srcObject = mediaStream;
      }
      setIsConnecting(false);
      
      newSocket.emit('join-room', appointmentId);
      
      newSocket.on('user-joined', (userId) => {
        const peer = new Peer({ initiator: true, stream: mediaStream, trickle: false });
        
        peer.on('signal', (signal) => {
          newSocket.emit('sending-signal', { 
            userToSignal: userId, 
            signal, 
            callerId: user.id 
          });
        });
        
        peer.on('stream', (remoteStream) => {
          addVideoStream(remoteStream, userId);
        });
        
        peersRef.current.push({ peer, userId });
      });
      
      newSocket.on('receiving-signal', ({ signal, callerId }) => {
        const peer = new Peer({ initiator: false, stream: mediaStream, trickle: false });
        
        peer.on('signal', (signal) => {
          newSocket.emit('returning-signal', { signal, callerId });
        });
        
        peer.on('stream', (remoteStream) => {
          addVideoStream(remoteStream, callerId);
        });
        
        peer.signal(signal);
        peersRef.current.push({ peer, userId: callerId });
      });
      
      newSocket.on('user-left', (userId) => {
        const videoContainer = document.getElementById(`video-${userId}`);
        if (videoContainer) {
          videoContainer.remove();
        }
        setPeers(prev => prev.filter(p => p.userId !== userId));
      });
      
      newSocket.on('message', (message) => {
        setMessages(prev => [...prev, message]);
      });
      
    } catch (error) {
      console.error('Error accessing media devices:', error);
      toast.error('Unable to access camera/microphone. Please check permissions.');
      setIsConnecting(false);
    }
  };
  
  const addVideoStream = (stream, userId) => {
    const videoElement = document.createElement('video');
    videoElement.srcObject = stream;
    videoElement.autoplay = true;
    videoElement.playsInline = true;
    videoElement.classList.add('w-full', 'h-full', 'object-cover', 'rounded-lg');
    
    const container = document.createElement('div');
    container.id = `video-${userId}`;
    container.classList.add('relative', 'bg-secondary-900', 'rounded-lg', 'overflow-hidden', 'aspect-video');
    
    const label = document.createElement('div');
    label.classList.add('absolute', 'bottom-2', 'left-2', 'bg-black/50', 'text-white', 'text-xs', 'px-2', 'py-1', 'rounded');
    label.textContent = userId === appointment?.doctorId?._id ? 'Doctor' : 'Patient';
    container.appendChild(videoElement);
    container.appendChild(label);
    
    document.getElementById('remote-videos').appendChild(container);
    setPeers(prev => [...prev, { userId }]);
  };
  
  const toggleMute = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = isMuted;
        setIsMuted(!isMuted);
      }
    }
  };
  
  const toggleVideo = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = isVideoOff;
        setIsVideoOff(!isVideoOff);
      }
    }
  };
  
  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const videoTrack = screenStream.getVideoTracks()[0];
        
        peersRef.current.forEach(({ peer }) => {
          const sender = peer._pc.getSenders().find(s => s.track?.kind === 'video');
          if (sender) sender.replaceTrack(videoTrack);
        });
        
        videoTrack.onended = () => {
          stopScreenShare();
        };
        
        setIsScreenSharing(true);
        toast.success('Screen sharing started');
      } catch (error) {
        console.error('Screen sharing error:', error);
        toast.error('Failed to start screen sharing');
      }
    } else {
      stopScreenShare();
    }
  };
  
  const stopScreenShare = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      peersRef.current.forEach(({ peer }) => {
        const sender = peer._pc.getSenders().find(s => s.track?.kind === 'video');
        if (sender && videoTrack) sender.replaceTrack(videoTrack);
      });
    }
    setIsScreenSharing(false);
    toast.success('Screen sharing stopped');
  };
  
  const sendMessage = () => {
    if (newMessage.trim() && socket) {
      const message = {
        sender: user.name,
        senderId: user.id,
        text: newMessage,
        timestamp: new Date().toISOString()
      };
      socket.emit('send-message', { roomId: appointmentId, message });
      setMessages([...messages, message]);
      setNewMessage('');
    }
  };
  
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };
  
  const endCall = async () => {
    if (window.confirm('Are you sure you want to end this consultation?')) {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      peersRef.current.forEach(({ peer }) => peer.destroy());
      
      await axios.put(`/api/appointments/${appointmentId}`, { status: 'completed' });
      toast.success('Consultation ended');
      navigate(user.role === 'doctor' ? '/doctor' : '/patient');
    }
  };
  
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (isConnecting) {
    return (
      <div className="min-h-screen bg-secondary-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-white text-lg">Connecting to consultation...</p>
          <p className="text-secondary-400 text-sm mt-2">Please wait while we establish the connection</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="h-screen bg-secondary-900 flex flex-col">
      {/* Video Grid */}
      <div className="flex-1 p-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
          {/* Local Video */}
          <div className="relative bg-black rounded-lg overflow-hidden">
            <video
              ref={userVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
              You {isMuted && '(Muted)'} {isVideoOff && '(Camera Off)'}
            </div>
            <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
              {formatDuration(callDuration)}
            </div>
          </div>
          
          {/* Remote Videos */}
          <div id="remote-videos" className="relative bg-black rounded-lg overflow-hidden">
            {peers.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-secondary-400">
                <div className="text-center">
                  <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Waiting for other participant to join...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Controls */}
      <div className="bg-secondary-800 border-t border-secondary-700 p-4">
        <div className="flex justify-center items-center gap-4">
          <button
            onClick={toggleMute}
            className={`p-3 rounded-full transition-colors ${
              isMuted ? 'bg-red-600 hover:bg-red-700' : 'bg-secondary-700 hover:bg-secondary-600'
            }`}
          >
            {isMuted ? <MicOff className="h-5 w-5 text-white" /> : <Mic className="h-5 w-5 text-white" />}
          </button>
          
          <button
            onClick={toggleVideo}
            className={`p-3 rounded-full transition-colors ${
              isVideoOff ? 'bg-red-600 hover:bg-red-700' : 'bg-secondary-700 hover:bg-secondary-600'
            }`}
          >
            {isVideoOff ? <VideoOff className="h-5 w-5 text-white" /> : <Video className="h-5 w-5 text-white" />}
          </button>
          
          <button
            onClick={toggleScreenShare}
            className={`p-3 rounded-full transition-colors ${
              isScreenSharing ? 'bg-primary-600' : 'bg-secondary-700 hover:bg-secondary-600'
            }`}
          >
            <Share2 className="h-5 w-5 text-white" />
          </button>
          
          <button
            onClick={() => setShowChat(!showChat)}
            className={`p-3 rounded-full transition-colors ${
              showChat ? 'bg-primary-600' : 'bg-secondary-700 hover:bg-secondary-600'
            }`}
          >
            <MessageSquare className="h-5 w-5 text-white" />
          </button>
          
          <button
            onClick={() => setShowParticipants(!showParticipants)}
            className="p-3 rounded-full bg-secondary-700 hover:bg-secondary-600 transition-colors"
          >
            <Users className="h-5 w-5 text-white" />
          </button>
          
          <button
            onClick={toggleFullscreen}
            className="p-3 rounded-full bg-secondary-700 hover:bg-secondary-600 transition-colors"
          >
            {isFullscreen ? <Minimize2 className="h-5 w-5 text-white" /> : <Maximize2 className="h-5 w-5 text-white" />}
          </button>
          
          <button
            onClick={endCall}
            className="p-3 rounded-full bg-red-600 hover:bg-red-700 transition-colors"
          >
            <PhoneOff className="h-5 w-5 text-white" />
          </button>
        </div>
      </div>
      
      {/* Chat Panel */}
      {showChat && (
        <div className="absolute right-4 top-20 w-96 bg-white dark:bg-secondary-800 rounded-lg shadow-xl border border-secondary-200 dark:border-secondary-700 flex flex-col h-96 z-10">
          <div className="p-3 border-b border-secondary-200 dark:border-secondary-700 font-semibold flex justify-between items-center">
            <span>Chat</span>
            <button onClick={() => setShowChat(false)} className="text-secondary-400 hover:text-secondary-600">✕</button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] p-2 rounded-lg ${
                  msg.senderId === user.id ? 'bg-primary-600 text-white' : 'bg-secondary-100 dark:bg-secondary-700'
                }`}>
                  <p className="text-xs font-semibold mb-1">{msg.sender}</p>
                  <p className="text-sm">{msg.text}</p>
                  <p className="text-xs opacity-70 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-secondary-200 dark:border-secondary-700 flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
            />
            <button
              onClick={sendMessage}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Send
            </button>
          </div>
        </div>
      )}
      
      {/* Participants Panel */}
      {showParticipants && (
        <div className="absolute right-4 top-20 w-80 bg-white dark:bg-secondary-800 rounded-lg shadow-xl border border-secondary-200 dark:border-secondary-700 z-10">
          <div className="p-3 border-b border-secondary-200 dark:border-secondary-700 font-semibold flex justify-between items-center">
            <span>Participants ({peers.length + 1})</span>
            <button onClick={() => setShowParticipants(false)} className="text-secondary-400 hover:text-secondary-600">✕</button>
          </div>
          <div className="p-3 space-y-2">
            <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary-50 dark:bg-secondary-700">
              <div className="h-8 w-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold">
                {user.name?.charAt(0)}
              </div>
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-xs text-secondary-500">You {user.role === 'doctor' ? '(Doctor)' : '(Patient)'}</p>
              </div>
            </div>
            {peers.map((peer, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-secondary-50 dark:bg-secondary-700">
                <div className="h-8 w-8 rounded-full bg-secondary-400 flex items-center justify-center text-white text-sm font-bold">
                  {peer.userId?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <p className="font-medium">{peer.userId === appointment?.doctorId?._id ? 'Doctor' : 'Patient'}</p>
                  <p className="text-xs text-secondary-500">Connected</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoConsultation;