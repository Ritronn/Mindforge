import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../AuthContext';

/* ─── REST API helper ─── */
async function roomApi(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) throw new Error(`Room API ${path} → ${res.status}`);
  return res.json();
}

/* ─── Status Helpers ─── */
function getStatusDisplay(status) {
  if (status === 'break') return { label: 'On Break', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)', emoji: '☕' };
  if (status === 'distracted') return { label: 'Distracted', color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', emoji: '⚡' };
  return { label: 'Focused', color: '#22c55e', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)', emoji: '📚' };
}

function timeAgo(timestamp) {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  return `${Math.floor(diffSec / 3600)}h ago`;
}

function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/* ─── SVG Icons ─── */
const CopyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
);
const MailIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const ChatIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);
const HeartIcon = ({ filled }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? '#ef4444' : 'none'} stroke={filled ? '#ef4444' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
);
const CommentIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
  </svg>
);
const PaperclipIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
  </svg>
);
const FileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/>
  </svg>
);

/* ─── DESIGN SYSTEM TOKENS ─── */
const CARD_STYLE = {
  background: 'var(--bg-card, #FFFFFF)',
  borderRadius: '14px',
  border: '1px solid var(--border, rgba(0, 0, 0, 0.08))',
  boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
};

const INPUT_STYLE = {
  width: '100%',
  height: '38px',
  background: 'var(--bg-secondary, #F0EFEB)',
  border: '1px solid var(--border, rgba(0, 0, 0, 0.08))',
  borderRadius: '8px',
  padding: '0 12px',
  color: 'var(--text-primary, #0A0A0A)',
  fontSize: '13px',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
};

const BTN_PRIMARY = {
  height: '38px',
  background: 'var(--accent-primary, #0A0A0A)',
  color: 'var(--bg-card, #FFFFFF)',
  border: 'none',
  borderRadius: '8px',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer',
  padding: '0 16px',
  transition: 'opacity 0.2s ease',
};

const BTN_SECONDARY = {
  height: '32px',
  background: 'var(--bg-secondary, #F0EFEB)',
  color: 'var(--text-primary, #0A0A0A)',
  border: '1px solid var(--border, rgba(0, 0, 0, 0.08))',
  borderRadius: '6px',
  fontSize: '11px',
  fontWeight: 500,
  cursor: 'pointer',
  padding: '0 10px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
};

/* ─── Member Card Component ─── */
function MemberCard({ member, isYou, onOpenDirectChat }) {
  const statusInfo = getStatusDisplay(member.status);
  const avatarLetter = (member.display_name?.[0] || '?').toUpperCase();
  
  return (
    <div style={{
      ...CARD_STYLE,
      padding: '10px 14px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: isYou ? 'rgba(0,0,0,0.02)' : '#FFFFFF',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ position: 'relative' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            background: 'var(--bg-secondary, #F0EFEB)',
            border: '1px solid var(--border, rgba(0, 0, 0, 0.08))',
            color: 'var(--text-primary, #0A0A0A)', fontWeight: 700, fontSize: '13px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {avatarLetter}
          </div>
          <div style={{
            position: 'absolute', bottom: '-1px', right: '-1px',
            width: '8px', height: '8px', borderRadius: '50%',
            background: statusInfo.color, border: '2px solid #FFFFFF',
          }} />
        </div>

        <div>
          <div style={{ color: 'var(--text-primary, #0A0A0A)', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
            {member.display_name}
            {isYou && (
              <span style={{ color: 'var(--text-secondary, #6B6B65)', fontSize: '10px', fontWeight: 400 }}>
                (You)
              </span>
            )}
          </div>
          <div style={{ color: statusInfo.color, fontSize: '11px', marginTop: '1px', display: 'flex', alignItems: 'center', gap: '3px' }}>
            {statusInfo.emoji} {statusInfo.label}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ color: statusInfo.color, fontSize: '16px', fontWeight: 700 }}>
          {member.score || 0}
        </span>

        {!isYou && (
          <button
            onClick={() => onOpenDirectChat(member)}
            style={BTN_SECONDARY}
          >
            <ChatIcon /> Direct Message
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Email Invite Modal ─── */
function InviteModal({ roomCode, roomName, onClose }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  function handleSend() {
    if (!email.trim()) return;
    const subject = encodeURIComponent(`Join my Focus Room on MindForge: "${roomName}"`);
    const body = encodeURIComponent(
      `Hey!\n\nI'm studying on MindForge and created a Focus Room. Join me!\n\nRoom Code: ${roomCode}\nRoom Name: ${roomName}\n\nOpen MindForge → Focus Room → Enter the code to join.\n\nLet's focus together! 🧠`
    );
    window.open(`mailto:${email}?subject=${subject}&body=${body}`);
    setSent(true);
    setTimeout(() => { setSent(false); onClose(); }, 1500);
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, background: 'rgba(0,0,0,0.5)' }}
      onClick={onClose}
    >
      <div style={{ ...CARD_STYLE, width: '360px', padding: '20px' }} onClick={e => e.stopPropagation()}>
        <h3 style={{ color: 'var(--text-primary, #0A0A0A)', fontSize: '15px', fontWeight: 600, margin: '0 0 4px 0' }}>Invite via Email</h3>
        <p style={{ color: 'var(--text-secondary, #6B6B65)', fontSize: '12px', margin: '0 0 14px 0' }}>Send room code directly to a friend</p>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="friend@email.com"
            style={{ ...INPUT_STYLE, flex: 1 }}
            autoFocus
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button
            onClick={handleSend}
            disabled={!email.trim() || sent}
            style={{
              ...BTN_PRIMARY,
              opacity: !email.trim() || sent ? 0.5 : 1,
              cursor: email.trim() && !sent ? 'pointer' : 'not-allowed',
            }}
          >
            {sent ? <><CheckIcon /> Sent</> : <><MailIcon /> Send</>}
          </button>
        </div>
        <button onClick={onClose} style={{ marginTop: '10px', width: '100%', background: 'transparent', border: 'none', color: 'var(--text-secondary, #6B6B65)', fontSize: '12px', cursor: 'pointer', padding: '4px' }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

/* ─── MAIN FOCUS ROOM COMPONENT ─── */
export default function FocusRoom() {
  const { user } = useAuth();
  const [roomCode, setRoomCode] = useState('');
  const [roomName, setRoomName] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [inputRoomName, setInputRoomName] = useState('');
  const [userName, setUserName] = useState('');
  const [inRoom, setInRoom] = useState(false);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Interactive Tab State: 'chat' | 'feed'
  const [activeTab, setActiveTab] = useState('chat');
  const [chats, setChats] = useState([]);
  const [chatTarget, setChatTarget] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null); // { name, url, type, size }
  
  // Feed Posts State
  const [posts, setPosts] = useState([]);
  const [postInput, setPostInput] = useState('');
  const [commentInputs, setCommentInputs] = useState({});
  const [activeCommentPostId, setActiveCommentPostId] = useState(null);

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const pollRef = useRef(null);
  const chatScrollRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user?.email) setUserName(user.email.split('@')[0]);
  }, [user]);

  useEffect(() => {
    checkActiveRoom();
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  useEffect(() => {
    if (activeTab === 'chat' && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chats, activeTab, chatTarget]);

  async function checkActiveRoom() {
    try {
      const result = await roomApi('/room/active');
      if (result?.room) {
        setRoomCode(result.room.id);
        setRoomName(result.room.name);
        setMembers(result.members || []);
        setInRoom(true);
        startPolling(result.room.id);
      }
    } catch (err) {
      console.error('[FocusRoom] checkActiveRoom error:', err);
    }
  }

  function startPolling(code) {
    if (pollRef.current) clearInterval(pollRef.current);
    fetchRoomData(code);
    pollRef.current = setInterval(() => fetchRoomData(code), 2500);
  }

  async function fetchRoomData(code) {
    try {
      const [mRes, cRes, pRes] = await Promise.all([
        roomApi(`/room/members/${code}`),
        roomApi(`/room/chats/${code}`),
        roomApi(`/room/posts/${code}`),
      ]);
      if (mRes?.members) setMembers(mRes.members);
      if (cRes?.chats) setChats(cRes.chats);
      if (pRes?.posts) setPosts(pRes.posts);
    } catch {}
  }

  async function createRoom() {
    if (!userName.trim() || !inputRoomName.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await roomApi('/room/create', { method: 'POST', body: JSON.stringify({ name: inputRoomName.trim(), displayName: userName.trim() }) });
      if (result.error) { setError(result.error); setLoading(false); return; }
      setRoomCode(result.code);
      setRoomName(inputRoomName.trim());
      setInRoom(true);
      startPolling(result.code);
    } catch (err) {
      setError(err.message || 'Failed to create room');
    }
    setLoading(false);
  }

  async function joinRoom() {
    if (!userName.trim() || inputCode.length < 6) return;
    setLoading(true);
    setError('');
    try {
      const result = await roomApi('/room/join', { method: 'POST', body: JSON.stringify({ code: inputCode.trim(), displayName: userName.trim() }) });
      if (result.error) { setError(result.error); setLoading(false); return; }
      setRoomCode(inputCode.toUpperCase());
      setRoomName(result.room?.name || 'Focus Room');
      setInRoom(true);
      startPolling(inputCode.toUpperCase());
    } catch (err) {
      setError(err.message || 'Failed to join room');
    }
    setLoading(false);
  }

  async function leaveRoom() {
    if (pollRef.current) clearInterval(pollRef.current);
    try { await roomApi('/room/leave', { method: 'POST', body: JSON.stringify({ code: roomCode }) }); } catch {}
    setInRoom(false);
    setRoomCode('');
    setRoomName('');
    setMembers([]);
    setChats([]);
    setPosts([]);
    setInputCode('');
    setInputRoomName('');
  }

  function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedFile({
        name: file.name,
        type: file.type,
        size: file.size,
        url: event.target?.result, // Base64 Data URL
      });
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // Reset input
  }

  async function handleSendMessage() {
    if (!chatInput.trim() && !selectedFile) return;
    const text = chatInput.trim();
    const fileToSend = selectedFile;

    setChatInput('');
    setSelectedFile(null);

    try {
      await roomApi('/room/chat/send', {
        method: 'POST',
        body: JSON.stringify({
          code: roomCode,
          text,
          file: fileToSend,
          recipientId: chatTarget ? chatTarget.user_id : null,
          senderName: userName,
        }),
      });
      fetchRoomData(roomCode);
    } catch (err) {
      console.error('Failed to send chat:', err);
    }
  }

  async function handleCreatePost() {
    if (!postInput.trim()) return;
    const content = postInput.trim();
    setPostInput('');
    try {
      await roomApi('/room/post/create', {
        method: 'POST',
        body: JSON.stringify({
          code: roomCode,
          content,
          authorName: userName,
        }),
      });
      fetchRoomData(roomCode);
    } catch (err) {
      console.error('Failed to create post:', err);
    }
  }

  async function handleLikePost(postId) {
    try {
      await roomApi('/room/post/like', {
        method: 'POST',
        body: JSON.stringify({ code: roomCode, postId }),
      });
      fetchRoomData(roomCode);
    } catch (err) {
      console.error('Failed to like post:', err);
    }
  }

  async function handleReactPost(postId, emoji) {
    try {
      await roomApi('/room/post/react', {
        method: 'POST',
        body: JSON.stringify({ code: roomCode, postId, emoji }),
      });
      fetchRoomData(roomCode);
    } catch (err) {
      console.error('Failed to react to post:', err);
    }
  }

  async function handleAddComment(postId) {
    const text = commentInputs[postId]?.trim();
    if (!text) return;
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    try {
      await roomApi('/room/post/comment', {
        method: 'POST',
        body: JSON.stringify({ code: roomCode, postId, text, authorName: userName }),
      });
      fetchRoomData(roomCode);
    } catch (err) {
      console.error('Failed to comment on post:', err);
    }
  }

  function copyCode() {
    navigator.clipboard.writeText(roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  function copyLink() {
    navigator.clipboard.writeText(roomCode);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  const currentUserId = user?.id;

  /* ─── LOBBY VIEW ─── */
  if (!inRoom) {
    return (
      <div style={{
        width: '100%', minHeight: 'calc(100vh - 60px)', background: 'var(--bg-page, #F5F4F0)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '32px 16px',
        fontFamily: 'var(--font-body, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)',
      }}>
        <h1 style={{ color: 'var(--text-primary, #0A0A0A)', fontSize: '34px', fontWeight: 500, margin: '0 0 48px 0', letterSpacing: '-0.5px' }}>
          Focus <span style={{ color: 'var(--text-secondary, #6B6B65)', fontWeight: 300 }}>Room</span>
        </h1>

        {error && (
          <div style={{
            marginBottom: '24px', padding: '10px 16px', borderRadius: '10px',
            background: 'rgba(239,68,68,0.1)', color: '#ef4444',
            border: '1px solid rgba(239,68,68,0.2)', fontSize: '13px', fontWeight: 500,
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'stretch', gap: '0', maxWidth: '740px', width: '100%' }}>
          {/* Create Room Card */}
          <div style={{ ...CARD_STYLE, flex: 1, padding: '28px 32px 32px' }}>
            <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-secondary, #6B6B65)', marginBottom: '16px', fontWeight: 600 }}>
              YOUR NAME
            </div>
            <input
              type="text"
              value={userName}
              onChange={e => setUserName(e.target.value)}
              placeholder="Enter your name"
              style={INPUT_STYLE}
            />

            <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-secondary, #6B6B65)', margin: '16px 0 10px', fontWeight: 600 }}>
              ROOM NAME
            </div>
            <input
              type="text"
              value={inputRoomName}
              onChange={e => setInputRoomName(e.target.value)}
              placeholder="e.g. Exam Prep, Study Squad"
              style={INPUT_STYLE}
              onKeyDown={e => e.key === 'Enter' && createRoom()}
            />

            <button
              onClick={createRoom}
              disabled={!userName.trim() || !inputRoomName.trim() || loading}
              style={{
                ...BTN_PRIMARY,
                width: '100%',
                marginTop: '16px',
                opacity: !userName.trim() || !inputRoomName.trim() || loading ? 0.4 : 1,
                cursor: !userName.trim() || !inputRoomName.trim() || loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Creating…' : 'Create New Room'}
            </button>
          </div>

          {/* OR Divider */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '56px', flexShrink: 0 }}>
            <span style={{ color: 'var(--text-secondary, #6B6B65)', fontSize: '12px', fontWeight: 500 }}>OR</span>
          </div>

          {/* Join Room Card */}
          <div style={{ ...CARD_STYLE, flex: 1, padding: '28px 32px 32px' }}>
            <div style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-secondary, #6B6B65)', marginBottom: '16px', fontWeight: 600 }}>
              ROOM CODE
            </div>
            <input
              type="text"
              value={inputCode}
              onChange={e => setInputCode(e.target.value.toUpperCase())}
              placeholder="ROOM CODE"
              maxLength={6}
              style={{ ...INPUT_STYLE, letterSpacing: '3px', fontFamily: 'monospace', textTransform: 'uppercase' }}
              onKeyDown={e => e.key === 'Enter' && joinRoom()}
            />

            <button
              onClick={joinRoom}
              disabled={!userName.trim() || inputCode.length < 6 || loading}
              style={{
                ...BTN_PRIMARY,
                width: '100%',
                marginTop: '16px',
                opacity: !userName.trim() || inputCode.length < 6 || loading ? 0.4 : 1,
                cursor: !userName.trim() || inputCode.length < 6 || loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Joining…' : 'Join'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* Filter visible chats */
  const visibleChats = chats.filter(c => {
    if (!chatTarget) return c.recipient_id === null;
    return (
      (c.sender_id === currentUserId && c.recipient_id === chatTarget.user_id) ||
      (c.sender_id === chatTarget.user_id && c.recipient_id === currentUserId)
    );
  });

  return (
    <div style={{
      width: '100%', height: 'calc(100vh - 60px)', background: 'var(--bg-page, #F5F4F0)',
      padding: '20px 32px', boxSizing: 'border-box',
      fontFamily: 'var(--font-body, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)',
      overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      
      {/* ─── 1. TOP HEADER BAR ─── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexShrink: 0 }}>
        <div>
          <h2 style={{ color: 'var(--text-primary, #0A0A0A)', fontSize: '22px', fontWeight: 700, margin: '0 0 2px 0' }}>
            {roomName}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              background: '#FFFFFF', border: '1px solid var(--border, rgba(0, 0, 0, 0.08))',
              borderRadius: '6px', padding: '2px 8px', color: 'var(--text-primary, #0A0A0A)',
              fontSize: '12px', fontFamily: 'monospace', letterSpacing: '2px', fontWeight: 600,
            }}>
              {roomCode}
            </span>
            <span style={{ color: 'var(--text-secondary, #6B6B65)', fontSize: '12px' }}>
              {members.length} Participant{members.length !== 1 ? 's' : ''} Online
            </span>
          </div>
        </div>

        <button
          onClick={leaveRoom}
          style={{
            background: '#FFFFFF', color: 'var(--text-primary, #0A0A0A)',
            border: '1px solid var(--border, rgba(0, 0, 0, 0.08))',
            borderRadius: '8px', padding: '6px 14px', fontSize: '12px', cursor: 'pointer', fontWeight: 500,
          }}
        >
          Leave Room
        </button>
      </div>

      {/* ─── 2. ROOM SHARE BAR ─── */}
      <div style={{ ...CARD_STYLE, width: '100%', marginBottom: '16px', padding: '10px 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--text-secondary, #6B6B65)', fontWeight: 600 }}>
            Share Room
          </span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { label: copiedCode ? 'Copied Code!' : 'Copy Room Code', icon: copiedCode ? <CheckIcon /> : <CopyIcon />, action: copyCode, copied: copiedCode },
              { label: copiedLink ? 'Copied Link!' : 'Copy Invite Link', icon: copiedLink ? <CheckIcon /> : <CopyIcon />, action: copyLink, copied: copiedLink },
              { label: 'Invite via Email', icon: <MailIcon />, action: () => setShowInviteModal(true), copied: false },
            ].map(({ label, icon, action, copied }) => (
              <button
                key={label}
                onClick={action}
                style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  padding: '5px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 500,
                  cursor: 'pointer', transition: 'all 0.15s',
                  background: copied ? 'rgba(34,197,94,0.1)' : 'var(--bg-secondary, #F0EFEB)',
                  border: `1px solid ${copied ? 'rgba(34,197,94,0.3)' : 'var(--border, rgba(0, 0, 0, 0.08))'}`,
                  color: copied ? '#22c55e' : 'var(--text-primary, #0A0A0A)',
                }}
              >
                {icon} {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 3. MAIN WORKSPACE GRID ─── */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(300px, 420px) 1fr', gap: '20px', alignItems: 'stretch', minHeight: 0 }}>
        
        {/* LEFT COLUMN: Members List & Leaderboard */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto' }}>
          
          {/* Members List Section */}
          <div>
            <h3 style={{ color: 'var(--text-primary, #0A0A0A)', fontSize: '13px', fontWeight: 600, margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              Members
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {members.map(m => (
                <MemberCard
                  key={m.id || m.user_id}
                  member={m}
                  isYou={m.user_id === currentUserId}
                  onOpenDirectChat={(target) => {
                    setChatTarget(target);
                    setActiveTab('chat');
                  }}
                />
              ))}
            </div>
          </div>

          {/* Leaderboard Section */}
          <div>
            <h3 style={{ color: 'var(--text-primary, #0A0A0A)', fontSize: '13px', fontWeight: 600, margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              Leaderboard
            </h3>
            <div style={{ ...CARD_STYLE, padding: '0', overflow: 'hidden' }}>
              {[...members]
                .sort((a, b) => (b.score || 0) - (a.score || 0))
                .map((m, i) => {
                  const medals = ['🥇', '🥈', '🥉'];
                  const medal = i < 3 ? medals[i] : `#${i + 1}`;
                  const barWidth = Math.max(10, m.score || 0);
                  const statusInfo = getStatusDisplay(m.status);
                  const isYou = m.user_id === currentUserId;

                  return (
                    <div
                      key={m.id || m.user_id}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '10px 14px',
                        borderTop: i > 0 ? '1px solid var(--border, rgba(0, 0, 0, 0.08))' : 'none',
                        background: isYou ? 'rgba(0,0,0,0.02)' : 'transparent',
                      }}
                    >
                      <span style={{ fontSize: '14px', width: '20px', textAlign: 'center', flexShrink: 0 }}>{medal}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '110px', flexShrink: 0 }}>
                        <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: statusInfo.color, flexShrink: 0 }} />
                        <span style={{ color: 'var(--text-primary, #0A0A0A)', fontSize: '12px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {m.display_name}
                          {isYou && <span style={{ color: 'var(--text-secondary, #6B6B65)', fontSize: '10px', marginLeft: '3px' }}>(You)</span>}
                        </span>
                      </div>
                      <div style={{ flex: 1, height: '14px', borderRadius: '4px', overflow: 'hidden', background: 'var(--bg-secondary, #F0EFEB)' }}>
                        <div style={{
                          height: '100%', borderRadius: '4px',
                          width: `${barWidth}%`, background: statusInfo.color,
                          opacity: 0.85, transition: 'width 0.7s ease-out',
                        }} />
                      </div>
                      <span style={{ color: statusInfo.color, fontSize: '13px', fontWeight: 700, width: '28px', textAlign: 'right' }}>
                        {m.score || 0}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Interactive Room Feature Panel (Chat & Feed) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', height: '100%', minHeight: 0 }}>
          
          {/* Feature Tab Switcher Bar */}
          <div style={{ ...CARD_STYLE, padding: '3px', display: 'flex', background: 'var(--bg-secondary, #F0EFEB)', flexShrink: 0 }}>
            <button
              onClick={() => setActiveTab('chat')}
              style={{
                flex: 1, padding: '6px 10px', borderRadius: '6px', border: 'none',
                fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                background: activeTab === 'chat' ? '#FFFFFF' : 'transparent',
                color: activeTab === 'chat' ? 'var(--text-primary, #0A0A0A)' : 'var(--text-secondary, #6B6B65)',
                transition: 'all 0.15s ease',
              }}
            >
              💬 {chatTarget ? `Chat (${chatTarget.display_name})` : 'Focus Room Chat'}
            </button>
            <button
              onClick={() => setActiveTab('feed')}
              style={{
                flex: 1, padding: '6px 10px', borderRadius: '6px', border: 'none',
                fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                background: activeTab === 'feed' ? '#FFFFFF' : 'transparent',
                color: activeTab === 'feed' ? 'var(--text-primary, #0A0A0A)' : 'var(--text-secondary, #6B6B65)',
                transition: 'all 0.15s ease',
              }}
            >
              📸 Room Feed & Posts
            </button>
          </div>

          {/* TAB 1: REAL-TIME FOCUS ROOM CHAT SECTION WITH FILE & PHOTO SHARING */}
          {activeTab === 'chat' && (
            <div style={{ ...CARD_STYLE, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* Chat Sub-Header */}
              <div style={{
                padding: '10px 14px', borderBottom: '1px solid var(--border, rgba(0, 0, 0, 0.08))',
                background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0
              }}>
                <div>
                  <div style={{ color: 'var(--text-primary, #0A0A0A)', fontSize: '13px', fontWeight: 600 }}>
                    {chatTarget ? `Direct Message: ${chatTarget.display_name}` : 'Group Focus Room Chat'}
                  </div>
                  <div style={{ color: 'var(--text-secondary, #6B6B65)', fontSize: '11px' }}>
                    {chatTarget ? '1-on-1 Private Channel' : 'Messages & files remain visible until the last participant leaves'}
                  </div>
                </div>

                {chatTarget && (
                  <button
                    onClick={() => setChatTarget(null)}
                    style={{
                      background: 'var(--bg-secondary, #F0EFEB)', color: 'var(--text-primary, #0A0A0A)',
                      border: 'none', borderRadius: '6px', padding: '3px 8px', fontSize: '11px', fontWeight: 500, cursor: 'pointer'
                    }}
                  >
                    Switch to Group Chat
                  </button>
                )}
              </div>

              {/* Chat Message List */}
              <div ref={chatScrollRef} style={{ flex: 1, padding: '12px 14px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', background: 'var(--bg-page, #F5F4F0)', minHeight: 0 }}>
                {visibleChats.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--text-secondary, #6B6B65)', margin: 'auto', fontSize: '12px' }}>
                    <p style={{ fontSize: '20px', margin: '0 0 4px 0' }}>💬</p>
                    No messages yet in {chatTarget ? `direct chat with ${chatTarget.display_name}` : 'the focus room chat'}. Send a text, photo, or document to start!
                  </div>
                ) : (
                  visibleChats.map(msg => {
                    const isMe = msg.sender_id === currentUserId;
                    const file = msg.file;
                    const isImage = file && file.type?.startsWith('image/');

                    return (
                      <div
                        key={msg.id}
                        style={{
                          alignSelf: isMe ? 'flex-end' : 'flex-start',
                          maxWidth: '82%',
                        }}
                      >
                        <div style={{
                          fontSize: '10px', color: 'var(--text-secondary, #6B6B65)', fontWeight: 500, marginBottom: '2px',
                          textAlign: isMe ? 'right' : 'left'
                        }}>
                          {isMe ? 'You' : msg.sender_name} • {timeAgo(msg.timestamp)}
                        </div>

                        <div style={{
                          padding: '8px 12px', borderRadius: '10px',
                          background: isMe ? 'var(--text-primary, #0A0A0A)' : '#FFFFFF',
                          color: isMe ? '#FFFFFF' : 'var(--text-primary, #0A0A0A)',
                          border: isMe ? 'none' : '1px solid var(--border, rgba(0, 0, 0, 0.08))',
                          fontSize: '12.5px', lineHeight: '1.4', wordBreak: 'break-word',
                        }}>
                          {/* File / Image Attachment View */}
                          {file && (
                            <div style={{ marginBottom: msg.text ? '6px' : '0' }}>
                              {isImage ? (
                                <a href={file.url} target="_blank" rel="noopener noreferrer" style={{ display: 'block' }}>
                                  <img
                                    src={file.url}
                                    alt={file.name}
                                    style={{ maxWidth: '220px', maxHeight: '180px', borderRadius: '6px', objectFit: 'cover', display: 'block' }}
                                  />
                                </a>
                              ) : (
                                <a
                                  href={file.url}
                                  download={file.name}
                                  style={{
                                    display: 'flex', alignItems: 'center', gap: '8px',
                                    padding: '6px 10px', borderRadius: '6px',
                                    background: isMe ? 'rgba(255,255,255,0.15)' : 'var(--bg-secondary, #F0EFEB)',
                                    color: isMe ? '#FFFFFF' : 'var(--text-primary, #0A0A0A)',
                                    textDecoration: 'none', fontSize: '11.5px', fontWeight: 500,
                                  }}
                                >
                                  <FileIcon />
                                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }}>
                                    <div>{file.name}</div>
                                    <div style={{ opacity: 0.7, fontSize: '10px' }}>{formatFileSize(file.size)}</div>
                                  </div>
                                </a>
                              )}
                            </div>
                          )}

                          {/* Text Message */}
                          {msg.text && <div>{msg.text}</div>}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Selected File Preview Box */}
              {selectedFile && (
                <div style={{
                  padding: '6px 12px', background: 'var(--bg-secondary, #F0EFEB)',
                  borderTop: '1px solid var(--border, rgba(0, 0, 0, 0.08))',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  fontSize: '11.5px', color: 'var(--text-primary, #0A0A0A)', flexShrink: 0
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
                    <PaperclipIcon />
                    <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
                      {selectedFile.name}
                    </span>
                    <span style={{ color: 'var(--text-secondary, #6B6B65)', fontSize: '10.5px' }}>({formatFileSize(selectedFile.size)})</span>
                  </div>
                  <button
                    onClick={() => setSelectedFile(null)}
                    style={{ background: 'transparent', border: 'none', color: '#ef4444', fontSize: '14px', cursor: 'pointer', fontWeight: 700 }}
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Hidden File Input */}
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileSelect}
              />

              {/* Chat Input Bar */}
              <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border, rgba(0, 0, 0, 0.08))', background: '#FFFFFF', display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  title="Attach Photo or Document"
                  style={{
                    height: '36px', width: '36px', borderRadius: '8px',
                    background: 'var(--bg-secondary, #F0EFEB)',
                    border: '1px solid var(--border, rgba(0, 0, 0, 0.08))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: 'var(--text-primary, #0A0A0A)', flexShrink: 0,
                  }}
                >
                  <PaperclipIcon />
                </button>

                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder={chatTarget ? `Message ${chatTarget.display_name}...` : "Message room members..."}
                  style={{ ...INPUT_STYLE, flex: 1, height: '36px', fontSize: '12.5px' }}
                  onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!chatInput.trim() && !selectedFile}
                  style={{
                    ...BTN_PRIMARY,
                    height: '36px',
                    padding: '0 14px',
                    fontSize: '12px',
                    opacity: chatInput.trim() || selectedFile ? 1 : 0.4,
                  }}
                >
                  Send
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: ROOM FEED & POSTS SECTION */}
          {activeTab === 'feed' && (
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
              
              {/* Post Creation Box */}
              <div style={{ ...CARD_STYLE, padding: '14px', flexShrink: 0 }}>
                <div style={{ fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--text-secondary, #6B6B65)', fontWeight: 600, marginBottom: '6px' }}>
                  POST ROOM UPDATE
                </div>
                <textarea
                  value={postInput}
                  onChange={e => setPostInput(e.target.value)}
                  placeholder="Share a study update, key concept, or goal with the room..."
                  style={{
                    width: '100%', height: '54px', background: 'var(--bg-secondary, #F0EFEB)',
                    border: '1px solid var(--border, rgba(0, 0, 0, 0.08))', borderRadius: '8px',
                    padding: '8px 10px', color: 'var(--text-primary, #0A0A0A)', fontSize: '12.5px',
                    outline: 'none', resize: 'none', boxSizing: 'border-box', fontFamily: 'inherit'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <button
                    onClick={handleCreatePost}
                    disabled={!postInput.trim()}
                    style={{
                      ...BTN_PRIMARY,
                      height: '30px',
                      padding: '0 12px',
                      fontSize: '11.5px',
                      opacity: postInput.trim() ? 1 : 0.4,
                    }}
                  >
                    Share Post
                  </button>
                </div>
              </div>

              {/* Room Posts Feed List */}
              {posts.length === 0 ? (
                <div style={{ ...CARD_STYLE, padding: '24px', textAlign: 'center', color: 'var(--text-secondary, #6B6B65)', fontSize: '12px' }}>
                  No posts created in this room yet. Share an update above!
                </div>
              ) : (
                posts.map(post => {
                  const isLikedByMe = post.likedBy && post.likedBy.includes(currentUserId);
                  const isCommentingThis = activeCommentPostId === post.id;
                  const reactions = post.reactions || {};
                  const comments = post.comments || [];

                  return (
                    <div key={post.id} style={{ ...CARD_STYLE, padding: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <div style={{ color: 'var(--text-primary, #0A0A0A)', fontSize: '12.5px', fontWeight: 600 }}>
                          {post.author_name}
                        </div>
                        <div style={{ color: 'var(--text-secondary, #6B6B65)', fontSize: '10.5px' }}>
                          {timeAgo(post.created_at)}
                        </div>
                      </div>

                      <div style={{ color: 'var(--text-primary, #0A0A0A)', fontSize: '12.5px', lineHeight: '1.45', whiteSpace: 'pre-wrap', marginBottom: '10px' }}>
                        {post.content}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderTop: '1px solid var(--border, rgba(0, 0, 0, 0.08))', paddingTop: '8px' }}>
                        <button
                          onClick={() => handleLikePost(post.id)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '4px', background: 'transparent',
                            border: 'none', cursor: 'pointer', color: isLikedByMe ? '#ef4444' : 'var(--text-secondary, #6B6B65)',
                            fontSize: '11.5px', fontWeight: 500
                          }}
                        >
                          <HeartIcon filled={isLikedByMe} />
                          <span>{post.likes || 0} Likes</span>
                        </button>

                        {['🔥', '👏', '💡'].map(emoji => {
                          const count = (reactions[emoji] || []).length;
                          const reactedByMe = (reactions[emoji] || []).includes(currentUserId);
                          return (
                            <button
                              key={emoji}
                              onClick={() => handleReactPost(post.id, emoji)}
                              style={{
                                display: 'flex', alignItems: 'center', gap: '3px',
                                background: reactedByMe ? 'var(--bg-secondary, #F0EFEB)' : 'transparent',
                                border: '1px solid ' + (reactedByMe ? 'var(--border, rgba(0,0,0,0.15))' : 'transparent'),
                                borderRadius: '5px', padding: '1px 5px', cursor: 'pointer',
                                fontSize: '11px', color: 'var(--text-primary, #0A0A0A)'
                              }}
                            >
                              <span>{emoji}</span>
                              {count > 0 && <span style={{ fontSize: '10px', fontWeight: 600 }}>{count}</span>}
                            </button>
                          );
                        })}

                        <button
                          onClick={() => setActiveCommentPostId(isCommentingThis ? null : post.id)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '4px', background: 'transparent',
                            border: 'none', cursor: 'pointer', color: 'var(--text-secondary, #6B6B65)',
                            fontSize: '11.5px', fontWeight: 500, marginLeft: 'auto'
                          }}
                        >
                          <CommentIcon />
                          <span>{comments.length} Comments</span>
                        </button>
                      </div>

                      {comments.length > 0 && (
                        <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed var(--border, rgba(0,0,0,0.06))', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {comments.map(c => (
                            <div key={c.id} style={{ background: 'var(--bg-secondary, #F0EFEB)', borderRadius: '6px', padding: '6px 10px', fontSize: '11.5px' }}>
                              <div style={{ color: 'var(--text-primary, #0A0A0A)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                                <span>{c.author_name}</span>
                                <span style={{ color: 'var(--text-secondary, #6B6B65)', fontSize: '9.5px', fontWeight: 400 }}>{timeAgo(c.timestamp)}</span>
                              </div>
                              <div style={{ color: 'var(--text-primary, #0A0A0A)', lineHeight: '1.35' }}>{c.text}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {isCommentingThis && (
                        <div style={{ marginTop: '10px', display: 'flex', gap: '6px' }}>
                          <input
                            type="text"
                            value={commentInputs[post.id] || ''}
                            onChange={e => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                            placeholder="Write a comment..."
                            style={{ ...INPUT_STYLE, height: '30px', fontSize: '11.5px', flex: 1 }}
                            onKeyDown={e => e.key === 'Enter' && handleAddComment(post.id)}
                          />
                          <button
                            onClick={() => handleAddComment(post.id)}
                            disabled={!commentInputs[post.id]?.trim()}
                            style={{
                              ...BTN_PRIMARY,
                              height: '30px',
                              padding: '0 10px',
                              fontSize: '11.5px',
                              opacity: commentInputs[post.id]?.trim() ? 1 : 0.4,
                            }}
                          >
                            Comment
                          </button>
                        </div>
                      )}

                    </div>
                  );
                })
              )}

            </div>
          )}

        </div>

      </div>

      {showInviteModal && (
        <InviteModal
          roomCode={roomCode}
          roomName={roomName}
          onClose={() => setShowInviteModal(false)}
        />
      )}
    </div>
  );
}