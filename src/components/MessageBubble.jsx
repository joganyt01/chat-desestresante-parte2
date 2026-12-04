import React, { useEffect, useRef, useState } from 'react';

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export default function MessageBubble({ message, onPlayAudio, onStopAudio }) {
  const isUser = message.sender === 'user';
  const hasSticker = Boolean(message.sticker);
  const hasVoiceAudio = Boolean(message.voiceAudio);
  const hasImage = Boolean(message.image);
  const hasText = Boolean(message.text);
  const isEdited = Boolean(message.edited);
  const isVideoSticker =
    hasSticker && /\.(mp4|webm)$/i.test(message.sticker);

  const isStickerOnly =
    hasSticker && !hasText && !hasImage && !hasVoiceAudio && !isEdited;

  // Estado para sticker con audio (arranca en mute)
  const [isMuted, setIsMuted] = useState(true);

  // Estado para nota de voz con barra de progreso
  const voiceRef = useRef(null);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);
  const [voiceCurrentTime, setVoiceCurrentTime] = useState(0);
  const [voiceDuration, setVoiceDuration] = useState(0);

  useEffect(() => {
    return () => {
      if (voiceRef.current) {
        voiceRef.current.pause();
        voiceRef.current.src = '';
      }
    };
  }, []);

  const handleToggleSound = (e) => {
    e.stopPropagation();

    if (isMuted) {
      setIsMuted(false);
      if (message.audio && onPlayAudio) {
        onPlayAudio(message.audio);
      }
    } else {
      setIsMuted(true);
      if (onStopAudio) {
        onStopAudio();
      }
    }
  };

  const handleVoiceToggle = (e) => {
    e.stopPropagation();
    const audioEl = voiceRef.current;
    if (!audioEl) return;

    if (isVoicePlaying) {
      audioEl.pause();
      setIsVoicePlaying(false);
    } else {
      // Detiene cualquier otro audio activo en el chat antes de reproducir la nota de voz
      if (onStopAudio) onStopAudio();
      audioEl
        .play()
        .then(() => setIsVoicePlaying(true))
        .catch(() => setIsVoicePlaying(false));
    }
  };

  const handleSeek = (e) => {
    e.stopPropagation();
    const audioEl = voiceRef.current;
    if (!audioEl || !voiceDuration) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const newTime = (clickX / rect.width) * voiceDuration;
    audioEl.currentTime = newTime;
    setVoiceCurrentTime(newTime);
  };

  const progressPercent =
    voiceDuration > 0
      ? Math.min(100, (voiceCurrentTime / voiceDuration) * 100)
      : 0;

  return (
    <div className={`message-row ${isUser ? 'user' : 'bot'}`}>
      <div
        className={`message-bubble ${isUser ? 'user' : 'bot'} ${
          isStickerOnly ? 'sticker-only-transparent' : ''
        } elastic-pop`}
      >
        {hasSticker && (
          <div className="sticker-attachment">
            {message.audio && (
              <button
                type="button"
                className={`floating-audio-toggle ${
                  isMuted ? 'is-muted' : 'is-active'
                }`}
                onClick={handleToggleSound}
                title={
                  isMuted
                    ? 'En mute (OFF) - Clic para activar y escuchar'
                    : 'Sonido activo (ON) - Clic para mutear'
                }
                aria-label={
                  isMuted
                    ? 'Activar sonido del sticker'
                    : 'Mutear sonido del sticker'
                }
              >
                {isMuted ? '🔇' : '🔊'}
              </button>
            )}

            {isVideoSticker ? (
              <video
                src={message.sticker}
                className="chat-sticker-img"
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <img
                src={message.sticker}
                alt={message.stickerLabel || 'Sticker'}
                className="chat-sticker-img"
              />
            )}
          </div>
        )}

        {hasVoiceAudio && (
          <div className="voice-note-player">
            <audio
              ref={voiceRef}
              src={message.voiceAudio}
              preload="metadata"
              onLoadedMetadata={(e) =>
                setVoiceDuration(e.currentTarget.duration || 0)
              }
              onTimeUpdate={(e) =>
                setVoiceCurrentTime(e.currentTarget.currentTime || 0)
              }
              onEnded={() => {
                setIsVoicePlaying(false);
                setVoiceCurrentTime(0);
              }}
            />

            <button
              type="button"
              className="voice-play-circle"
              onClick={handleVoiceToggle}
              title={
                isVoicePlaying ? 'Pausar nota de voz' : 'Reproducir nota de voz'
              }
              aria-label={
                isVoicePlaying ? 'Pausar nota de voz' : 'Reproducir nota de voz'
              }
            >
              {isVoicePlaying ? '❚❚' : '▶'}
            </button>

            <div className="voice-track-wrapper">
              <div
                className="voice-progress-bar"
                onClick={handleSeek}
                role="slider"
                aria-label="Progreso de nota de voz"
                aria-valuemin={0}
                aria-valuemax={Math.round(voiceDuration)}
                aria-valuenow={Math.round(voiceCurrentTime)}
              >
                <div
                  className="voice-progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
                <span
                  className="voice-progress-thumb"
                  style={{ left: `${progressPercent}%` }}
                />
              </div>

              <div className="voice-meta-row">
                <span className="voice-time">
                  {isVoicePlaying || voiceCurrentTime > 0
                    ? formatDuration(voiceCurrentTime)
                    : formatDuration(voiceDuration)}
                </span>
                <span className="voice-mic-tag">🎤</span>
              </div>
            </div>
          </div>
        )}

        {(hasText || isEdited) && (
          <p className="message-text">
            {message.text}
            {isEdited && <span className="edited-badge">Editado</span>}
          </p>
        )}

        {hasImage && (
          <div className="image-attachment">
            <img
              src={message.image}
              alt="Captura de TTStickers"
              className="chat-attached-img"
            />
          </div>
        )}
      </div>
    </div>
  );
}