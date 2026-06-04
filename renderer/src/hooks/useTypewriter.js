import { useState, useEffect } from 'react';

/**
 * Custom hook to implement a typewriter effect.
 * @param {string} text - The text to type out.
 * @param {number} speed - The speed of typing per character in ms (default: 38ms).
 * @param {number} startDelay - The delay before starting the typewriter in ms (default: 600ms).
 * @returns {{displayed: string, done: boolean}}
 */
export default function useTypewriter(text, speed = 38, startDelay = 600) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!text) {
      setDisplayed('');
      setDone(true);
      return;
    }

    setDisplayed('');
    setDone(false);

    let intervalId;
    const timeoutId = setTimeout(() => {
      let index = 0;
      intervalId = setInterval(() => {
        setDisplayed(text.slice(0, index + 1));
        index++;
        if (index >= text.length) {
          clearInterval(intervalId);
          setDone(true);
        }
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [text, speed, startDelay]);

  return { displayed, done };
}
