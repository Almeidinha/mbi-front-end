import React, { ReactElement, useEffect, useRef, useLayoutEffect } from "react";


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
  const sanitizedRef = useRef(sanitizeMarkup(markup));

  useEffect(() => {
    sanitizedRef.current = sanitizeMarkup(markup);
  }, [markup]);

  useLayoutEffect(() => {
    if (elRef.current) {
      const range = document.createRange();
      range.selectNode(elRef.current);
      const documentFragment = range.createContextualFragment(sanitizedRef.current);
      elRef.current.innerHTML = '';
      elRef.current.append(documentFragment);
    }
  }, [sanitizedRef.current]);

  return <div 
    ref={elRef} 
    dangerouslySetInnerHTML={{ __html: sanitizedRef.current }}
  />;
};

export default DangerousElement;
