import React from 'react';

export default function TypingIndicator() {
  return (
    <div className="message-row bot">
      <div className="message-bubble bot typing-bubble" aria-label="Escribiendo">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
      </div>
    </div>
  );
}