// Opens the site-wide enquiry form from code (buttons in markup can use data-enquire instead).
export function openEnquiry(topic: string): void {
  window.dispatchEvent(new CustomEvent('aop-enquire', { detail: topic }));
}
