import React, { useEffect, useRef, useState } from 'react';
import ChatHeader from './components/ChatHeader';
import MessageBubble from './components/MessageBubble';
import TypingIndicator from './components/TypingIndicator';
import StickerDrawer from './components/StickerDrawer';
import {
  FALLBACK_RESPONSES,
  INITIAL_BOT_NOTIFICATION,
  SCRIPTED_RULES,
  assetUrl,
  flexNormalize,
  normalizeText,
} from './data/chatParte2Data';
import './App.css';

export default function App() {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isHoldingMic, setIsHoldingMic] = useState(false);

  const audioRef = useRef(null);
  const sfxAudioRef = useRef(null);
  const timerRef = useRef(null);
  const introTimerRef = useRef(null);
  const endOfChatRef = useRef(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const playSfx = (src) => {
    if (!src) return;
    if (sfxAudioRef.current) {
      sfxAudioRef.current.pause();
      sfxAudioRef.current.currentTime = 0;
    }
    const sfx = new Audio(src);
    sfxAudioRef.current = sfx;
    sfx.play().catch(() => {});
  };

  const playAudio = (src, onEndedCallback = null) => {
    if (!src) return;
    stopAudio();
    const nextAudio = new Audio(src);
    nextAudio.onended = () => {
      if (typeof onEndedCallback === 'function') {
        onEndedCallback();
      }
    };
    audioRef.current = nextAudio;
    nextAudio.play().catch(() => {
      if (typeof onEndedCallback === 'function') {
        onEndedCallback();
      }
    });
  };

  const scheduleBotReply = (rule) => {
    if (timerRef.current) clearTimeout(timerRef.current);

    const hasBotContent = Boolean(
      rule.botText || rule.botSticker || rule.botAudio || rule.botImage
    );

    if (!hasBotContent && !rule.editPreviousBotText) {
      setIsTyping(false);
      return;
    }

    setIsTyping(true);

    const baseDelay = rule.delayms ?? 900;
    const typingDelay = baseDelay + 3000;

    timerRef.current = setTimeout(() => {
      setIsTyping(false);

      setMessages((prev) => {
        let updated = [...prev];

        if (rule.editPreviousBotText) {
          for (let i = updated.length - 1; i >= 0; i -= 1) {
            if (updated[i].sender === 'bot') {
              updated[i] = {
                ...updated[i],
                text: rule.editPreviousBotText,
                edited: true,
              };
              break;
            }
          }
        }

        if (hasBotContent) {
          const botMsg = {
            id: `${Date.now()}-bot-${Math.random().toString(36).slice(2, 7)}`,
            sender: 'bot',
            text: rule.botText || '',
            sticker: rule.botSticker || null,
            stickerLabel: rule.botStickerLabel || 'Sticker del bot',
            audio: rule.botAudio || null,
            image: rule.botImage || null,
          };
          updated = [...updated, botMsg];
        }

        return updated;
      });

      if (hasBotContent || rule.editPreviousBotText) {
        playAudio(assetUrl('audios/burbuja.mp3'));
      }
    }, typingDelay);
  };

  const triggerInitialNotification = () => {
    if (introTimerRef.current) clearTimeout(introTimerRef.current);
    setMessages([]);
    setIsTyping(true);

    introTimerRef.current = setTimeout(() => {
      setIsTyping(false);
      setMessages([
        {
          ...INITIAL_BOT_NOTIFICATION,
          id: `init-${Date.now()}`,
        },
      ]);
      playAudio(assetUrl('audios/burbuja.mp3'));
    }, 650);
  };

  useEffect(() => {
    triggerInitialNotification();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (introTimerRef.current) clearTimeout(introTimerRef.current);
      if (sfxAudioRef.current) {
        sfxAudioRef.current.pause();
        sfxAudioRef.current.src = '';
      }
      stopAudio();
    };
  }, []);

  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleMicPressStart = () => {
    setIsHoldingMic(true);
    playSfx(assetUrl('audios/boton.mp3'));
  };

  const handleMicPressEnd = () => {
    if (!isHoldingMic) return;
    setIsHoldingMic(false);

    const voiceSrc = assetUrl('audios/voz.ogg');

    const voiceMsg = {
      id: `${Date.now()}-voice`,
      sender: 'user',
      text: '',
      sticker: null,
      audio: null,
      voiceAudio: voiceSrc,
      voiceLabel: 'voz.ogg',
      image: null,
    };

    setMessages((prev) => [...prev, voiceMsg]);

    const matchedRule =
      SCRIPTED_RULES.find((r) => r.triggerType === 'voice') || {
        delayms: 900,
        botText: 'Saquelo 🔥',
        botSticker: assetUrl('stickers/bot_2.webp'),
        botAudio: assetUrl('audios/stk_bot_2.mp3'),
        botImage: null,
      };

    scheduleBotReply(matchedRule);
  };

  const handleSelectSticker = (stickerObj) => {
    const typedText = inputText.trim();
    const finalText = typedText || stickerObj.text || '';

    const userMsg = {
      id: `${Date.now()}-u-${Math.random().toString(36).slice(2, 7)}`,
      sender: 'user',
      text: finalText,
      sticker: stickerObj.image,
      stickerLabel: stickerObj.label,
      audio: stickerObj.audio,
      image: null,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (typedText) {
      setInputText('');
    }
    playAudio(assetUrl('audios/tip.mp3'));

    const matchedRule =
      SCRIPTED_RULES.find(
        (r) => r.triggerType === 'sticker' && r.triggerValue === stickerObj.id
      ) || {
        delayms: 900,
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
    playAudio(assetUrl('audios/tip.mp3'));

    const normalized = normalizeText(raw);
    const rawFlex = flexNormalize(raw);
    const exactFlex = rawFlex.replace(/(.)\1+/g, '$1');

    const matchedRule =
      SCRIPTED_RULES.find((r) => {
        if (r.triggerType !== 'text') return false;

        const candidates = [
          r.triggerValue,
          ...(Array.isArray(r.matchAny) ? r.matchAny : []),
        ].filter(Boolean);

        return candidates.some((candidate) => {
          const candNorm = normalizeText(candidate);
          const candFlex = flexNormalize(candidate);
          const candCollapsed = candFlex.replace(/(.)\1+/g, '$1');

          return (
            normalized === candNorm ||
            (candFlex.length > 0 && rawFlex.includes(candFlex)) ||
            (candCollapsed.length > 0 && exactFlex.includes(candCollapsed))
          );
        });
      }) || {
        delayms: 900,
        ...FALLBACK_RESPONSES[
          Math.floor(Math.random() * FALLBACK_RESPONSES.length)
        ],
      };

    scheduleBotReply(matchedRule);
  };

  const handleResetChat = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (sfxAudioRef.current) {
      sfxAudioRef.current.pause();
      sfxAudioRef.current.currentTime = 0;
    }
    stopAudio();
    setIsTyping(false);
    triggerInitialNotification();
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
              onStopAudio={stopAudio}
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
          <button
            type="button"
            className={`mic-hold-btn ${isHoldingMic ? 'is-holding' : ''}`}
            onMouseDown={handleMicPressStart}
            onMouseUp={handleMicPressEnd}
            onMouseLeave={handleMicPressEnd}
            onTouchStart={(e) => {
              e.preventDefault();
              handleMicPressStart();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              handleMicPressEnd();
            }}
            title="Mantén pulsado y suelta para enviar voz.ogg"
            aria-label="Mantener pulsado para enviar audio"
          >
            🎤
          </button>
          <button type="submit" className="send-btn">
            Enviar
          </button>
        </form>
      </main>
    </div>
  );
}