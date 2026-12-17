/**
 * Extracts an attribute value from an HTML fragment.
 * Used to read backend metadata embedded in header markup (e.g. data-code-col).
 */
export const extractPropValue = (html: string, propName: string): string | null => {
  const dom = new DOMParser().parseFromString(html, "text/html");
  if (!dom) {
    return null;
  }

  const element = dom.querySelector(`[${propName}]`);
  if (!element) {
    return null;
  }

  return element.getAttribute(propName);
}
