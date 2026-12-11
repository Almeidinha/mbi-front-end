import React, { ReactElement, useLayoutEffect, useMemo, useRef } from "react";


interface DangerousElementProps {
  markup: string;
}

const sanitizeMarkup = (markup: string): string => {
  // Remove any <script> tags and their contents
  let sanitized = markup.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  // Remove on* event attributes (onclick, onerror, etc.)
  sanitized = sanitized.replace(/\s+on\w+\s*=\s*("[^"]*"|'[^']*'|[^>\s]+)/gi, '');
  // Remove javascript: URLs
  sanitized = sanitized.replace(/javascript:/gi, '');
  return sanitized;
};

const DangerousElement: React.FC<DangerousElementProps> = ({ markup }): ReactElement => {
  const elRef = useRef<HTMLDivElement>(null);
  const sanitized = useMemo(() => sanitizeMarkup(markup), [markup]);

  useLayoutEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const range = document.createRange();
    range.selectNode(el);
    const documentFragment = range.createContextualFragment(sanitized);
    el.innerHTML = '';
    el.append(documentFragment);
  }, [sanitized]);

  return <div 
    ref={elRef} 
    dangerouslySetInnerHTML={{ __html: sanitized }}
  />;
};

export default DangerousElement;
