let promptEvent;
export const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone === true;
export function getInstallPrompt() {
  return promptEvent;
}
export function setupInstall() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    promptEvent = event;
    window.dispatchEvent(new Event("eduvia:install"));
  });
  window.addEventListener("appinstalled", () => {
    promptEvent = undefined;
    window.dispatchEvent(new Event("eduvia:install"));
  });
  if ("serviceWorker" in navigator && import.meta.env.PROD)
    navigator.serviceWorker.register("/sw.js").catch(() => {});
}
export async function promptInstall() {
  if (!promptEvent) return false;
  const event = promptEvent;
  promptEvent = undefined;
  await event.prompt();
  const result = await event.userChoice;
  window.dispatchEvent(new Event("eduvia:install"));
  return result.outcome === "accepted";
}
