'use client';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import styled, { keyframes } from 'styled-components';
import type { Dictionary } from '@/get-dictionary';
import {
  applyA11y,
  COLOR_MODES,
  defaultA11y,
  loadA11y,
  saveA11y,
  TEXT_SCALES,
  type ColorMode,
  type A11ySettings,
} from '@/lib/a11y';
import { colors } from '@/theme';

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(14, 59, 36, 0.45); }
  70% { box-shadow: 0 0 0 14px rgba(14, 59, 36, 0); }
  100% { box-shadow: 0 0 0 0 rgba(14, 59, 36, 0); }
`;

// Fixed support-style widget in the bottom-right corner. Rendered through a
// portal so the header's backdrop-filter cannot pull it out of the viewport.
const Widget = styled.div`
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
`;

const Bubble = styled.div`
  position: relative;
  max-width: 260px;
  padding: 12px 40px 12px 16px;
  border: 1px solid ${colors.line};
  border-radius: 16px 16px 4px 16px;
  background: ${colors.white};
  box-shadow: 0 10px 28px rgba(47, 52, 50, 0.16);
  animation: ${fadeIn} 0.3s ease-out;
`;

const BubbleText = styled.button`
  padding: 0;
  border: 0;
  background: none;
  color: ${colors.ink};
  font: inherit;
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;

  &:hover {
    color: ${colors.brandDark};
  }
`;

const BubbleClose = styled.button`
  position: absolute;
  top: 6px;
  right: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: ${colors.muted};
  cursor: pointer;

  &:hover {
    background: ${colors.creamSoft};
    color: ${colors.ink};
  }
`;

// How long the welcome message stays up for a first-time visitor.
const BUBBLE_MS = 3 * 60 * 1000;
const BUBBLE_SEEN_KEY = 'a11y-bubble-seen';

const Trigger = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  min-width: 60px;
  padding: 0;
  border: 2px solid ${colors.brandDark};
  border-radius: 50%;
  background: ${colors.brandDark};
  color: ${colors.white};
  box-shadow: 0 10px 24px rgba(14, 59, 36, 0.3);
  cursor: pointer;
  animation: ${pulse} 2.4s ease-out infinite;

  svg {
    width: 30px;
    height: 30px;
    flex-shrink: 0;
  }

  &:hover {
    background: ${colors.brandDeep};
    border-color: ${colors.brandDeep};
  }
`;

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(14, 59, 36, 0.55);
`;

const Panel = styled.div`
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 201;
  width: min(440px, 100%);
  overflow-y: auto;
  padding: 28px 24px 40px;
  background: ${colors.white};
  color: ${colors.ink};
  border-left: 1px solid ${colors.line};
  box-shadow: -18px 0 40px rgba(47, 52, 50, 0.18);
`;

const PanelHead = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;

  h2 {
    font-size: 1.5rem;
  }
`;

const Note = styled.p`
  margin-top: 8px;
  color: ${colors.muted};
  font-size: 0.9375rem;
`;

const CloseButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border: 1px solid ${colors.line};
  border-radius: 10px;
  background: ${colors.creamSoft};
  color: ${colors.ink};
  cursor: pointer;
`;

const GroupTitle = styled.h3`
  margin: 28px 0 12px;
  font-size: 0.875rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${colors.muted};
`;

const SizeRow = styled.div`
  display: grid;
  grid-template-columns: 56px 1fr 56px;
  align-items: center;
  gap: 12px;
  text-align: center;
  font-weight: 700;
`;

const SizeButton = styled.button`
  height: 52px;
  border: 1px solid ${colors.line};
  border-radius: 10px;
  background: ${colors.creamSoft};
  color: ${colors.ink};
  font-size: 1.25rem;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const ColorGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
`;

const ColorButton = styled.button`
  min-height: 48px;
  padding: 8px 12px;
  border: 2px solid ${colors.line};
  border-radius: 12px;
  background: ${colors.creamSoft};
  color: ${colors.ink};
  font-weight: 700;
  cursor: pointer;

  &[aria-pressed='true'] {
    border-color: ${colors.brandDark};
    background: ${colors.brandDark};
    color: ${colors.white};
  }
`;

const OptionList = styled.ul`
  display: grid;
  gap: 12px;
`;

const Option = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border: 1px solid ${colors.line};
  border-radius: 12px;
  background: ${colors.creamSoft};

  strong {
    display: block;
  }

  span {
    display: block;
    margin-top: 4px;
    color: ${colors.muted};
    font-size: 0.9375rem;
  }
`;

const Switch = styled.button`
  flex-shrink: 0;
  min-width: 112px;
  min-height: 44px;
  padding: 8px 16px;
  border: 2px solid ${colors.brandDark};
  border-radius: 999px;
  background: ${colors.white};
  color: ${colors.brandDeep};
  font-weight: 700;
  cursor: pointer;

  &[aria-pressed='true'] {
    background: ${colors.brandDark};
    color: ${colors.white};
  }
`;

const ResetButton = styled.button`
  margin-top: 24px;
  width: 100%;
  min-height: 48px;
  border: 2px solid ${colors.line};
  border-radius: 999px;
  background: transparent;
  color: ${colors.ink};
  font-weight: 700;
  cursor: pointer;
`;

type Toggle =
  | 'highContrast'
  | 'reduceMotion'
  | 'readableText'
  | 'underlineLinks'
  | 'largeCursor'
  | 'hideImages'
  | 'strongFocus';

export default function AccessibilityMenu({ dictionary }: { dictionary: Dictionary['a11y'] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  // Whether the device has a voice for the page language. `null` = not checked yet.
  const [hasVoice, setHasVoice] = useState<boolean | null>(null);
  const [speechSupported, setSpeechSupported] = useState(false);
  const pathname = usePathname();
  const [settings, setSettings] = useState<A11ySettings>(defaultA11y);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const colorId = useId();

  const stopReading = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  // Checks which voices the device has for the current page language. If the
  // list is empty (not loaded yet, or unsupported), the feature stays available.
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    setSpeechSupported(true);
    const isGeorgian = document.documentElement.lang === 'ka';
    const check = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) return setHasVoice(true);
      const prefix = isGeorgian ? 'ka' : 'en';
      setHasVoice(voices.some((v) => v.lang.toLowerCase().startsWith(prefix)));
    };
    check();
    window.speechSynthesis.addEventListener('voiceschanged', check);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', check);
  }, []);

  const readPage = useCallback(() => {
    if (!('speechSynthesis' in window)) return;
    const text = (document.querySelector('main') ?? document.body).innerText.trim();
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = document.documentElement.lang === 'ka' ? 'ka-GE' : 'en-US';
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }, []);

  // Stop reading when the visitor moves to another page or leaves the site.
  useEffect(() => {
    stopReading();
  }, [pathname, stopReading]);

  useEffect(() => stopReading, [stopReading]);

  const dismissBubble = useCallback(() => {
    setShowBubble(false);
    try {
      localStorage.setItem(BUBBLE_SEEN_KEY, '1');
    } catch {
      // Ignore: the message simply may show again next visit.
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    setSettings(loadA11y());

    // Show the welcome message once per browser, then remember it was seen.
    let seen = false;
    try {
      seen = localStorage.getItem(BUBBLE_SEEN_KEY) === '1';
    } catch {
      // Storage unavailable (private window, blocked site data): show it anyway.
    }
    if (seen) return;
    setShowBubble(true);
    const timer = window.setTimeout(dismissBubble, BUBBLE_MS);
    return () => window.clearTimeout(timer);
  }, [dismissBubble]);

  const update = useCallback((next: A11ySettings) => {
    setSettings(next);
    applyA11y(next);
    saveA11y(next);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>('button')?.focus();
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab' || !panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>('button:not(:disabled)');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const options: { key: Toggle; title: string; hint: string }[] = [
    { key: 'highContrast', title: dictionary.contrast, hint: dictionary.contrastHint },
    { key: 'reduceMotion', title: dictionary.motion, hint: dictionary.motionHint },
    { key: 'readableText', title: dictionary.readable, hint: dictionary.readableHint },
    { key: 'underlineLinks', title: dictionary.links, hint: dictionary.linksHint },
    { key: 'strongFocus', title: dictionary.focus, hint: dictionary.focusHint },
    { key: 'largeCursor', title: dictionary.cursor, hint: dictionary.cursorHint },
    { key: 'hideImages', title: dictionary.images, hint: dictionary.imagesHint },
  ];

  const percent = Math.round(TEXT_SCALES[settings.scaleIndex] * 100);

  const trigger = (
    <Widget>
      {showBubble && (
        <Bubble>
          <BubbleText type="button" onClick={() => setOpen(true)}>
            {dictionary.bubble}
          </BubbleText>
          <BubbleClose type="button" aria-label={dictionary.dismiss} onClick={dismissBubble}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="2" />
            </svg>
          </BubbleClose>
        </Bubble>
      )}
      <Trigger
        ref={triggerRef}
        type="button"
        aria-label={dictionary.open}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="4.5" r="2" fill="currentColor" />
          <path
            d="M4.5 8.5l7.5 1.2 7.5-1.2M12 9.7V15m0 0l-3.5 5.5M12 15l3.5 5.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Trigger>
    </Widget>
  );

  return (
    <>
      {mounted && createPortal(trigger, document.body)}

      {open &&
        createPortal(
          <>
            <Backdrop onClick={close} />
            <Panel ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId}>
              <PanelHead>
                <div>
                  <h2 id={titleId}>{dictionary.title}</h2>
                  <Note>{dictionary.saved}</Note>
                </div>
                <CloseButton type="button" aria-label={dictionary.close} onClick={close}>
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </CloseButton>
              </PanelHead>

              <GroupTitle>{dictionary.textSize}</GroupTitle>
              <SizeRow>
                <SizeButton
                  type="button"
                  aria-label={dictionary.smaller}
                  disabled={settings.scaleIndex === 0}
                  onClick={() => update({ ...settings, scaleIndex: settings.scaleIndex - 1 })}
                >
                  A−
                </SizeButton>
                <span aria-live="polite">
                  {percent === 100 ? dictionary.normal : `${percent}%`}
                </span>
                <SizeButton
                  type="button"
                  aria-label={dictionary.larger}
                  disabled={settings.scaleIndex === TEXT_SCALES.length - 1}
                  onClick={() => update({ ...settings, scaleIndex: settings.scaleIndex + 1 })}
                >
                  A+
                </SizeButton>
              </SizeRow>

              <GroupTitle id={colorId}>{dictionary.colors}</GroupTitle>
              <ColorGrid role="group" aria-labelledby={colorId}>
                {COLOR_MODES.map((mode: ColorMode) => (
                  <ColorButton
                    key={mode}
                    type="button"
                    aria-pressed={settings.colorMode === mode}
                    onClick={() => update({ ...settings, colorMode: mode })}
                  >
                    {dictionary.colorModes[mode]}
                  </ColorButton>
                ))}
              </ColorGrid>

              <GroupTitle>{dictionary.modes}</GroupTitle>
              <OptionList>
                {options.map((o) => (
                  <Option key={o.key}>
                    <div>
                      <strong>{o.title}</strong>
                      <span>{o.hint}</span>
                    </div>
                    <Switch
                      type="button"
                      aria-pressed={settings[o.key]}
                      aria-label={o.title}
                      onClick={() => update({ ...settings, [o.key]: !settings[o.key] })}
                    >
                      {settings[o.key] ? dictionary.on : dictionary.off}
                    </Switch>
                  </Option>
                ))}
              </OptionList>

              <GroupTitle>{dictionary.listenGroup}</GroupTitle>
              {!speechSupported || hasVoice === false ? (
                <Note>
                  {!speechSupported ? dictionary.listenUnsupported : dictionary.listenNoVoice}
                </Note>
              ) : (
                <OptionList>
                  <Option>
                    <div>
                      <strong>{dictionary.listenTitle}</strong>
                      <span>{dictionary.listenHint}</span>
                    </div>
                    <Switch
                      type="button"
                      aria-pressed={speaking}
                      aria-label={dictionary.listenTitle}
                      onClick={() => (speaking ? stopReading() : readPage())}
                    >
                      {speaking ? dictionary.listenStop : dictionary.listenStart}
                    </Switch>
                  </Option>
                </OptionList>
              )}

              <ResetButton type="button" onClick={() => update(defaultA11y)}>
                {dictionary.reset}
              </ResetButton>
            </Panel>
          </>,
          document.body
        )}
    </>
  );
}
