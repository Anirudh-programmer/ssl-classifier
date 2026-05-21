// components/AgentWidget.jsx — auto-listening floating agent
import { useRef, useEffect, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { X } from 'lucide-react';
import Avatar3D from './Avatar3D.jsx';
import { useVoiceChat } from '../hooks/useVoiceChat.js';
import { executeActions } from '../lib/agentActions.js';
import { API_BASE } from '../lib/api';

export default function AgentWidget({ open, onClose, onNavigate }) {
  const [audioLevel, setAudioLevel] = useState(0);
  const [conversation, setConversation] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [introduced, setIntroduced] = useState(false);
  const [currentWord, setCurrentWord] = useState('');
  const [agentReply, setAgentReply] = useState('');
  const conversationRef = useRef([]);

  const closingRef = useRef(false);
  const {
    listening, speaking, supported,
    startListening, stopListening, speak, cancelSpeech,
  } = useVoiceChat({
    onTranscript: (text) => { sendToAgent(text); },
    onAudioLevel: (lvl) => setAudioLevel(lvl),
    onSpeakEnd: () => {
      setAudioLevel(0);
      setCurrentWord('');
      // Block restart if the widget is closed or in the process of closing
      if (!openRef.current || closingRef.current || !supported) return;
      // Delay so any pending close has time to set openRef.current = false
      setTimeout(() => {
        if (openRef.current && !closingRef.current) startListening();
      }, 500);
    },
    onSpeechBoundary: (info) => setCurrentWord(info.word || ''),
  });

  // Mirror open state in a ref so async callbacks can check it
  const openRef = useRef(open);
  useEffect(() => { openRef.current = open; }, [open]);
  useEffect(() => { conversationRef.current = conversation; }, [conversation]);

  // ── On open: introduce + auto-start listening ──
  useEffect(() => {
    if (!open) return;
    if (!introduced) {
      const intro = "Hi! I'm Maffa, Anirudh's assistant. Ask me anything about his projects, skills, or background.";
      setAgentReply(intro);
      setConversation([{ role: 'assistant', content: intro }]);
      setIntroduced(true);
      try { speak(intro); } catch (e) { }
      // After intro finishes, onSpeakEnd will auto-trigger listening
    } else {
      // Re-opened — always restart listening (states may be stale after close)
      cancelSpeech(false);
      setTimeout(() => {
        if (openRef.current && !closingRef.current && supported) startListening();
      }, 350);
    }
  }, [open]);

  // ── On close: stop everything ──
  useEffect(() => {
    if (!open) {
      closingRef.current = true;
      cancelSpeech(false);
      if (listening) stopListening();
      // Clear the sentinel a beat later, after callbacks have flushed
      const timer = setTimeout(() => { closingRef.current = false; }, 800);
      return () => clearTimeout(timer);
    }
  }, [open]);

  async function sendToAgent(userText) {
    if (!userText.trim()) return;
    const updated = [...conversationRef.current, { role: 'user', content: userText }];
    setConversation(updated);
    setThinking(true);
    try {
      const res = await fetch(API_BASE + '/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updated.slice(-10).map(({ role, content }) => ({ role, content }))
        }),
      });
      // Parse body even on non-2xx so we can read the detail
      let data = {};
      try { data = await res.json(); } catch (_) { }
      if (!res.ok) {
        const detail = (data && data.detail) || '';
        console.warn('[Agent] backend', res.status, detail);
        let errMsg;
        if (res.status === 503 && /key|configured|offline|GROQ/i.test(detail)) {
          errMsg = "I'm temporarily offline because the AI key isn't configured. If you are a recruiter, client, or student looking to connect, please email Anirudh directly at anirudhsingh3019@gmail.com — he'd love to chat!";
        } else if (/token limit|so sorry/i.test(detail)) {
          errMsg = "Oh dear! I've had so many wonderful conversations today that I've temporarily run out of daily chat credits. If you're a recruiter, client, or student looking to connect with Anirudh, please don't let this stop you! You can easily fill out the contact form below or email him directly at anirudhsingh3019@gmail.com — he'd love to hear from you!";
        } else if (res.status === 429) {
          errMsg = "Whoa, slow down just a bit! I'm absolutely thrilled to chat with you, but let's take a quick breath and try that again in a couple of seconds!";
        } else if (res.status === 502) {
          errMsg = "Oh no! I'm experiencing a brief connection hiccup with my AI model. If you are a recruiter looking at my profile or a client wanting to work together, please feel free to drop Anirudh a message using the contact form below. He'll get right back to you!";
        } else if (res.status === 400) {
          errMsg = "Hmm, I didn't quite catch that. Could you rephrase your question? I'm ready when you are!";
        } else {
          errMsg = "I'm experiencing a brief server hitch. If you are a recruiter, client, or student wanting to get in touch, please drop a line using the contact form below or email Anirudh at anirudhsingh3019@gmail.com!";
        }
        setConversation((c) => [...c, { role: 'assistant', content: errMsg }]);
        setAgentReply(errMsg);
        setThinking(false);
        speak(errMsg);
        return;
      }
      const reply = (data.reply || '').trim();
      if (!reply) {
        const errMsg = "I got a blank reply back from my brain. Could you ask that in a slightly different way?";
        setConversation((c) => [...c, { role: 'assistant', content: errMsg }]);
        setAgentReply(errMsg);
        setThinking(false);
        speak(errMsg);
        return;
      }
      const actions = Array.isArray(data.actions) ? data.actions : [];
      setConversation((c) => [...c, { role: 'assistant', content: reply, actions }]);
      setAgentReply(reply);
      setThinking(false);
      speak(reply);
      if (actions.length > 0) {
        setTimeout(() => executeActions(actions), 350);
      }
    } catch (err) {
      console.error('[Agent] network error', err);
      setThinking(false);
      const errMsg = "Oops! It looks like I'm having a little trouble connecting to my server brain right now. If you're a recruiter, client, or student wanting to reach out, please make sure you're connected to the internet and try refreshing. You can also reach Anirudh directly at anirudhsingh3019@gmail.com!";
      setConversation((c) => [...c, { role: 'assistant', content: errMsg }]);
      setAgentReply(errMsg);
      speak(errMsg);
    }
  }

  // Status text shown right below the avatar
  let status = '';
  let statusClass = 'idle';
  if (thinking) { status = 'Thinking...'; statusClass = 'thinking'; }
  else if (listening) { status = 'Listening...'; statusClass = 'listening'; }
  else if (speaking) { status = 'Speaking...'; statusClass = 'speaking'; }
  else if (!supported) { status = 'Voice not supported'; statusClass = 'err'; }
  else { status = 'Ready'; statusClass = 'idle'; }

  return (
    <div
      className={`agent-mini ${open ? 'open' : 'closed'}`}
      id="agent-widget"
      aria-hidden={!open}
    >
      <div className="agent-mini-stage">
        <Canvas
          camera={{ position: [0, 0, 1.4], fov: 28 }}
          frameloop={open ? 'always' : 'demand'}
          gl={{ antialias: true, alpha: true, premultipliedAlpha: false }}
          style={{ background: 'transparent' }}
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[2, 3, 4]} intensity={0.8} />
          <directionalLight position={[-2, 1, 2]} intensity={0.35} color="#ffd1f5" />
          <Suspense fallback={null}>
            <Avatar3D
              speaking={speaking}
              audioLevel={audioLevel}
              currentText={currentWord}
            />
          </Suspense>
        </Canvas>
        {/* X button overlaid on top-right of avatar's head */}
        <button
          id="btn-agent-close"
          className="agent-mini-close"
          onClick={onClose}
          aria-label="Close agent"
          title="Close"
        >
          <X size={14} strokeWidth={2.6} />
        </button>
      </div>
      {/* Tiny status text under the avatar */}
      <div className={`agent-mini-status ${statusClass}`} id="agent-mini-status">
        {thinking && <span className="status-dots-mini"><span /><span /><span /> </span>}
        <span>{status}</span>
      </div>
    </div>
  );
}
