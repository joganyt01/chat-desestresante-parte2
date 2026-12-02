import React, { useEffect, useRef, useState } from 'react';
import ChatHeader from './components/ChatHeader';
import MessageBubble from './components/MessageBubble';
import TypingIndicator from './components/TypingIndicator';
import StickerDrawer from './components/StickerDrawer';
import {
  FALLBACK_RESPONSES,
  SCRIPTED_RULES,
  assetUrl,
  normalizeText,
} from './data/chatParte2Data';
import './App.css';

function createInitialMessages() {
  return [
    {
      id: 'welcome-1',
      sender: 'bot',
      text: '¿Qué hubo pues? Tire el sticker o el bug antes de que se me dañe más el día.',
      sticker: null,
      audio: null,
      image: null,
    },
  ];
}

export default function App() {
  const [messages, setMessages] = useState(createInitialMessages);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const endOfChatRef = useRef(null);

  const playAudio = (src) => {
    if (!src) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    const nextAudio = new Audio(src);
    audioRef.current = nextAudio;
    nextAudio.play().catch(() => {
      // Evita errores si el navegador bloquea autoplay antes de interacción
    });
  };

  const playSequence = (sources = []) => {
    const valid = sources.filter(Boolean);
    if (valid.length === 0) return;

    playAudio(valid[0]);
    if (valid.length > 1 && audioRef.current) {
      audioRef.current.onended = () => {
        playAudio(valid[1]);
      };
    }
  };

  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const scheduleBotReply = (rule) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsTyping(true);

    const delay = rule.delayms ?? 1400;
    timerRef.current = setTimeout(() => {
      setIsTyping(false);

      const botMsg = {
        id: `${Date.now()}-bot-${Math.random().toString(36).slice(2, 7)}`,
        sender: 'bot',
        text: rule.botText || '',
        sticker: rule.botSticker || null,
        audio: rule.botAudio || null,
        image: rule.botImage || null,
      };

      setMessages((prev) => [...prev, botMsg]);
      playSequence(['/audios/burbuja.mp3', rule.botAudio]);
    }, delay);
  };

  const handleSelectSticker = (stickerObj) => {
    const userMsg = {
      id: `${Date.now()}-u-${Math.random().toString(36).slice(2, 7)}`,
      sender: 'user',
      text: '',
      sticker: stickerObj.image,
      stickerLabel: stickerObj.label,
      audio: stickerObj.audio,
      image: null,
    };

    setMessages((prev) => [...prev, userMsg]);
    playSequence(['/audios/tip.mp3', stickerObj.audio]);

    const matchedRule =
      SCRIPTED_RULES.find(
        (r) => r.triggerType === 'sticker' && r.triggerValue === stickerObj.id
      ) || {
        delayms: 1400,
        ...FALLBACK_RESPONSES[
          Math.floor(Math.random() * FALLBACK_RESPONSES.length)
        ],
      };

    scheduleBotReply(matchedRule);
  };

  const handleSendText = (e) => {
    e.preventDefault();
    const raw = inputText.trim();
    if (!raw) return;

    const userMsg = {
      id: `${Date.now()}-t-${Math.random().toString(36).slice(2, 7)}`,
      sender: 'user',
      text: raw,
      sticker: null,
      audio: null,
      image: null,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    playAudio('/audios/tip.mp3');

    const normalized = normalizeText(raw);
    const matchedRule =
      SCRIPTED_RULES.find(
        (r) =>
          r.triggerType === 'text' &&
          normalizeText(r.triggerValue) === normalized
      ) || {
        delayms: 1400,
        ...FALLBACK_RESPONSES[
          Math.floor(Math.random() * FALLBACK_RESPONSES.length)
        ],
      };

    scheduleBotReply(matchedRule);
  };

  const handleResetChat = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsTyping(false);
    setMessages(createInitialMessages());
  };

  return (
    <div className="sky-viewport">
      <div className="clouds-layer" aria-hidden="true">
        <span className="cloud cloud-1" />
        <span className="cloud cloud-2" />
        <span className="cloud cloud-3" />
      </div>

      <main className="chat-shell">
        <ChatHeader onResetChat={handleResetChat} />

        <div className="messages-area">
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              onPlayAudio={playAudio}
            />
          ))}
          {isTyping && <TypingIndicator />}
          <div ref={endOfChatRef} />
        </div>

        <StickerDrawer
          onSelectSticker={handleSelectSticker}
          disabled={isTyping}
        />

        <form className="chat-input-bar" onSubmit={handleSendText}>
          <input
            type="text"
            className="chat-input"
            placeholder="Escriba algo, parcero..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button type="submit" className="send-btn">
            Enviar
          </button>
        </form>
      </main>
    </div>
  );
}