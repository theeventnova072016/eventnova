'use client';

import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';

export default function RecaptchaWidget({ onToken, resetSignal = 0 }) {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [scriptReady, setScriptReady] = useState(false);
  const handleToken = useCallback((token) => onToken(token), [onToken]);

  useEffect(() => {
    if (!siteKey || !scriptReady || !containerRef.current || !window.grecaptcha || widgetIdRef.current !== null) return;
    widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
      sitekey: siteKey,
      callback: handleToken,
      'expired-callback': () => handleToken(''),
      'error-callback': () => handleToken(''),
    });
  }, [handleToken, scriptReady, siteKey]);

  // Tokens are single-use: when the parent bumps resetSignal after a
  // submit, clear the widget so the visitor can solve it again.
  useEffect(() => {
    if (!resetSignal || widgetIdRef.current === null || !window.grecaptcha) return;
    window.grecaptcha.reset(widgetIdRef.current);
    handleToken('');
  }, [handleToken, resetSignal]);

  if (!siteKey) return null;
  return <div className="nova-recaptcha"><Script src="https://www.google.com/recaptcha/api.js?render=explicit" strategy="afterInteractive" onReady={() => setScriptReady(true)} /><div ref={containerRef} aria-label="reCAPTCHA verification" /></div>;
}
