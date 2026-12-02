import React from 'react';

export default function ChatHeader({ onResetChat }) {
  return (
    <header className="chat-header">
      <div className="chat-header__left">
        <div className="chat-avatar" aria-hidden="true">
          🤖
        </div>
        <div className="chat-header__info">
          <h1 className="chat-title">Chat Desestresante</h1>
          <span className="chat-status">
            <span className="status-dot" />
            Online
          </span>
        </div>
      </div>

      {onResetChat && (
        <button
          type="button"
          className="reset-btn"
          onClick={onResetChat}
          title="Reiniciar conversación para grabar toma"
        >
          Reiniciar
        </button>
      )}
    </header>
  );
}