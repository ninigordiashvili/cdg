'use client';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { colors } from '@/theme';

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 300;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(14, 59, 36, 0.55);
`;

const Dialog = styled.div`
  position: relative;
  width: min(720px, 100%);
  max-height: min(86vh, 900px);
  overflow-y: auto;
  padding: 36px 32px 40px;
  border-radius: 24px;
  background: ${colors.white};
  color: ${colors.ink};
  box-shadow: 0 24px 60px rgba(14, 59, 36, 0.3);

  h2 {
    font-size: 1.5rem;
    margin-bottom: 16px;
    padding-right: 48px;
  }

  p {
    margin-top: 12px;
    line-height: 1.6;
  }

  @media (max-width: 480px) {
    padding: 28px 20px 32px;
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid ${colors.line};
  border-radius: 50%;
  background: ${colors.creamSoft};
  color: ${colors.ink};
  cursor: pointer;

  &:hover {
    border-color: ${colors.brandDark};
    color: ${colors.brandDark};
  }

  &:focus-visible {
    outline: 2px solid ${colors.brandDark};
    outline-offset: 2px;
  }
`;

/** Modal with long-form text. Closes on Escape, backdrop click or the close button. */
export default function DetailDialog({
  open,
  onClose,
  title,
  paragraphs,
  closeLabel,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  paragraphs: string[];
  closeLabel: string;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <Backdrop onClick={onClose}>
      <Dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <CloseButton ref={closeRef} type="button" aria-label={closeLabel} onClick={onClose}>
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" />
          </svg>
        </CloseButton>
        <h2 id={titleId}>{title}</h2>
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </Dialog>
    </Backdrop>,
    document.body
  );
}
