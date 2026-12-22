export function storedName() {
  try {
    return (
      JSON.parse(localStorage.getItem("eduvia-user"))?.nama_lengkap ||
      "Pengguna"
    );
  } catch {
    return "Pengguna";
  }
}
export const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
