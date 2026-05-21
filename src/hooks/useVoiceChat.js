import { useState, useEffect, useRef } from 'react';
import { API_BASE } from '../lib/api';

export function useVoiceChat({
  onTranscript,
  onSpeakStart,
  onSpeakEnd,
  onAudioLevel,
  onPartialTranscript,
  onSpeechBoundary
}) {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const audioIntervalRef = useRef(null);
  const ampIntervalRef = useRef(null);
  const chosenVoiceRef = useRef(null);
  const wantsListeningRef = useRef(false);
  const audioCtxRef = useRef(null);
  const sourceRef = useRef(null);
  const analyserRef = useRef(null);

  // 1. Detect API Support
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const supported = !!SR; // Output is handled by Edge TTS backend entirely

  // 3. Initialize Speech Recognition — factory function so we can recreate it
  const SpeechRecognitionClass = typeof window !== 'undefined'
    ? (window.SpeechRecognition || window.webkitSpeechRecognition)
    : null;

  function createRecognition() {
    if (!SpeechRecognitionClass) return null;

    const rec = new SpeechRecognitionClass();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = true;

    let silenceTimer = null;
    let lastInterim = '';
    // Tag each instance so stale onend events don't affect new ones
    const sessionId = Date.now();
    rec._sessionId = sessionId;

    rec.onresult = (event) => {
      if (recognitionRef.current?._sessionId !== sessionId) return;
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += t;
        else interim += t;
      }
      const display = (final || interim).trim();
      if (display) {
        onPartialTranscript?.(display);
        lastInterim = display;
      }
      if (silenceTimer) clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        if (lastInterim && wantsListeningRef.current && recognitionRef.current?._sessionId === sessionId) {
          const text = lastInterim;
          lastInterim = '';
          wantsListeningRef.current = false;
          try { rec.stop(); } catch (e) { }
          onTranscript?.(text);
        }
      }, 1500);
    };

    rec.onend = () => {
      if (recognitionRef.current?._sessionId !== sessionId) return; // stale — ignore
      if (!wantsListeningRef.current) {
        setListening(false);
      } else {
        // Browser auto-stopped (timeout etc.) — restart
        try { rec.start(); } catch (e) {
          console.warn('[useVoiceChat] rec.start() failed on auto-restart:', e);
          setListening(false);
        }
      }
    };

    rec.onerror = (event) => {
      if (recognitionRef.current?._sessionId !== sessionId) return;
      if (event.error === 'no-speech' || event.error === 'aborted') return;
      console.error('[useVoiceChat] Speech recognition error:', event.error);
      wantsListeningRef.current = false;
      setListening(false);
    };

    return rec;
  }

  useEffect(() => {
    if (!supported) return;
    // Create initial instance
    recognitionRef.current = createRecognition();
    return () => {
      wantsListeningRef.current = false;
      try { recognitionRef.current?.abort(); } catch (e) { }
      recognitionRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supported]);

  // 5. Actionable Controls
  const startListening = () => {
    if (!supported) return;
    setError(null);

    // Always abort the old instance and create a fresh one.
    // This eliminates the InvalidStateError race when close fires onend
    // just as we're trying to restart.
    try { recognitionRef.current?.abort(); } catch (e) { }
    const rec = createRecognition();
    recognitionRef.current = rec;

    wantsListeningRef.current = true;
    setListening(true);
    try {
      rec.start();
    } catch (err) {
      console.warn('[useVoiceChat] startListening failed:', err);
      setListening(false);
    }
  };

  const stopListening = () => {
    if (!supported) return;
    wantsListeningRef.current = false;
    try { recognitionRef.current?.stop(); } catch (err) { }
    setListening(false);
  };

  const speak = async (text) => {
    if (!text) return;
    if (!supported) return;

    cancelSpeech(false);

    try {
      setSpeaking(true);
      onSpeakStart?.();
      const res = await fetch(`${API_BASE}/api/agent/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!res.ok) throw new Error('TTS fetch failed');
      const arrayBuffer = await res.arrayBuffer();

      // Initialize or resume AudioContext
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtxRef.current.state === 'suspended') {
        await audioCtxRef.current.resume();
      }
      const audioBuffer = await audioCtxRef.current.decodeAudioData(arrayBuffer);
      const source = audioCtxRef.current.createBufferSource();
      source.buffer = audioBuffer;

      // Connect Analyser for real-time lip sync volume
      const analyser = audioCtxRef.current.createAnalyser();
      analyser.fftSize = 256;

      source.connect(analyser);
      analyser.connect(audioCtxRef.current.destination);

      sourceRef.current = source;
      analyserRef.current = analyser;

      source.onended = () => cancelSpeech(true);
      source.start(0);

      // 30 times a second, read the MP3's frequency to bounce the avatar's jaw
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      if (ampIntervalRef.current) clearInterval(ampIntervalRef.current);

      ampIntervalRef.current = setInterval(() => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        // Normalize roughly 0 to 1
        const volume = Math.min(1, (average / 128) * 1.1);
        onAudioLevel?.(volume);
      }, 16);

    } catch (err) {
      console.error('[useVoiceChat] TTS Error:', err);
      cancelSpeech(true);
    }
  };

  const cancelSpeech = (triggerEvent = true) => {
    if (sourceRef.current) {
      sourceRef.current.onended = null;
      try { sourceRef.current.stop(); } catch (e) { }
      sourceRef.current = null;
    }
    if (ampIntervalRef.current) {
      clearInterval(ampIntervalRef.current);
      ampIntervalRef.current = null;
    }
    onAudioLevel?.(0);
    setSpeaking(false);
    if (triggerEvent) onSpeakEnd?.();
  };

  // 6. Cleanup on Unmount
  useEffect(() => {
    return () => {
      wantsListeningRef.current = false;
      if (ampIntervalRef.current) {
        clearInterval(ampIntervalRef.current);
      }
      if (sourceRef.current) {
        try { sourceRef.current.stop(); } catch (e) { }
      }
    };
  }, []);

  return {
    listening,
    speaking,
    startListening,
    stopListening,
    speak,
    cancelSpeech,
    supported,
    error
  };
}
