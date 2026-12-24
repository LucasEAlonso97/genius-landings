export function trackEvent(eventName, payload = {}) {
  const event = {
    event_name: eventName,
    campaign: "mundial_2026",
    timestamp: new Date().toISOString(),
    ...payload,
  };

  // Ejemplo 1: GTM / DataLayer
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(event);

  // Ejemplo 2: si también mandan a un endpoint propio
  // navigator.sendBeacon?.("/api/events", JSON.stringify(event));
}