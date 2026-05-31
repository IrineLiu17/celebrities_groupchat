import { useEffect, useState } from 'react';
import './SpeechBubble.css';

interface SpeechBubbleProps {
  text: string;
  color: string;
  side?: 'left' | 'right' | 'top';
  visible: boolean;
}

export default function SpeechBubble({ text, color, side = 'top', visible }: SpeechBubbleProps) {
  const [displayed, setDisplayed] = useState('');
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (visible && text) {
      setShow(true);
      setDisplayed('');
      let i = 0;
      const interval = setInterval(() => {
        setDisplayed(text.slice(0, i + 1));
        i++;
        if (i >= text.length) clearInterval(interval);
      }, 60);
      return () => clearInterval(interval);
    } else {
      const t = setTimeout(() => setShow(false), 300);
      return () => clearTimeout(t);
    }
  }, [visible, text]);

  if (!show && !visible) return null;

  return (
    <div
      className={`speech-bubble speech-bubble--${side} ${visible ? 'speech-bubble--in' : 'speech-bubble--out'}`}
      style={{ '--bubble-color': color } as React.CSSProperties}
    >
      <span className="speech-bubble__text">{displayed}</span>
      <div className="speech-bubble__tail" />
    </div>
  );
}
