import React from 'react';

export default function MessageBubble({ message, onPlayAudio }) {
  const isUser = message.sender === 'user';
  const hasSticker = Boolean(message.sticker);
  const hasImage = Boolean(message.image);
  const hasText = Boolean(message.text);

  return (
    <div className={`message-row ${isUser ? 'user' : 'bot'}`}>
      <div className={`message-bubble ${isUser ? 'user' : 'bot'} elastic-pop`}>
        {hasSticker && (
          <div className="sticker-attachment">
            <img
              src={message.sticker}
              alt={message.stickerLabel || 'Sticker'}
              className="chat-sticker-img"
            />
            {message.audio && (
              <button
                type="button"
                className="replay-audio-btn"
                onClick={() => onPlayAudio(message.audio)}
                title="Reproducir audio del sticker"
              >
                🔊
              </button>
            )}
          </div>
        )}

        {hasText && <p className="message-text">{message.text}</p>}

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