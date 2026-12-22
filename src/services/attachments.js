import { API_URL } from "../config/config";

export async function planPayload(form, file, onProgress) {
  const data = { ...form, jadwal: new Date(form.jadwal).toISOString() };
  if (import.meta.env.VITE_BLOB_UPLOADS === "true") {
    if (file) {
      const user = JSON.parse(localStorage.getItem("eduvia-user") || "null");
      const userId = Number(user?.id_user || user?.id);
      const token = localStorage.getItem("token");
      if (!Number.isSafeInteger(userId) || userId < 1 || !token)
        throw new Error("Sesi tidak valid.");
      const name = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-150);
      const pathname = `eduvia/${userId}/${crypto.randomUUID()}--${name}`;
      const { upload } = await import("@vercel/blob/client");
      const blob = await upload(pathname, file, {
        access: "private",
        onUploadProgress: ({ percentage }) =>
          onProgress?.(Math.round(percentage)),
        handleUploadUrl: API_URL + "/rencana/blob-token",
        headers: { Authorization: "Bearer " + token },
        multipart: file.size > 5 * 1024 * 1024,
      });
      data.blobPath = blob.pathname;
    }
    return data;
  }
  const payload = new FormData();
  Object.entries(data).forEach(([key, value]) => payload.append(key, value));
  if (file) payload.append("upload", file);
  return payload;
}
