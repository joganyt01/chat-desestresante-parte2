import React from 'react';
import { USER_STICKERS } from '../data/chatParte2Data';

export default function StickerDrawer({ onSelectSticker, disabled }) {
  return (
    <section className="sticker-drawer" aria-label="Bandeja de stickers">
      <div className="sticker-drawer__header">
        <span>Stickers ttstickers.pro</span>
      </div>
      <div className="sticker-drawer__grid">
        {USER_STICKERS.map((stk) => (
          <button
            key={stk.id}
            type="button"
            className="sticker-item"
            disabled={disabled}
            onClick={() => onSelectSticker(stk)}
            title={stk.label}
          >
            <span className="speaker-badge" aria-hidden="true">
              🔊
            </span>
            <img src={stk.image} alt={stk.label} className="sticker-thumb" />
          </button>
        ))}
      </div>
    </section>
  );
}