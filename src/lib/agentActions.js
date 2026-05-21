// lib/agentActions.js — execute agent actions against the DOM
// Each action: { type: 'scroll'|'click'|'fill_form', id?, fields? }

function setReactInputValue(el, value) {
  // React tracks input values internally — we have to dispatch a proper
  // event that React's synthetic event system recognizes.
  const proto = el.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function scrollToSection(sectionId) {
  const el = document.getElementById(sectionId);
  if (!el) {
    console.warn('[agentActions] section not found:', sectionId);
    return false;
  }
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}

function clickElement(elementId) {
  const el = document.getElementById(elementId);
  if (!el) {
    console.warn('[agentActions] element not found:', elementId);
    return false;
  }
  // For <a target="_blank"> links (project demos, certs, etc.) browsers
  // silently block programmatic .click() across origins. Use window.open().
  if (el.tagName === 'A' && el.href && el.target === '_blank') {
    window.open(el.href, '_blank', 'noopener,noreferrer');
    return true;
  }
  el.click();
  return true;
}

function fillContactForm(fields) {
  // First scroll the form into view so the user sees it being filled
  scrollToSection('contact');
  const filled = [];
  if (fields['cf-name']) {
    const el = document.getElementById('cf-name');
    if (el) { setReactInputValue(el, fields['cf-name']); filled.push('name'); }
  }
  if (fields['cf-email']) {
    const el = document.getElementById('cf-email');
    if (el) { setReactInputValue(el, fields['cf-email']); filled.push('email'); }
  }
  if (fields['cf-message']) {
    const el = document.getElementById('cf-message');
    if (el) { setReactInputValue(el, fields['cf-message']); filled.push('message'); }
  }
  return filled.length > 0;
}

export async function executeActions(actions) {
  if (!Array.isArray(actions) || actions.length === 0) return;
  for (const act of actions) {
    try {
      if (act.type === 'scroll') {
        scrollToSection(act.id);
        await wait(900);  // wait for scroll to settle
      } else if (act.type === 'click') {
        clickElement(act.id);
        await wait(400);
      } else if (act.type === 'fill_form') {
        fillContactForm(act.fields || {});
        await wait(800);
      }
    } catch (e) {
      console.error('[agentActions] error executing', act, e);
    }
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
