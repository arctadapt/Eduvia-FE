import { api } from "./api";
export const listPlans = async () => (await api.get("/rencana/get")).data;
export const getPlan = async (id) => (await api.get("/rencana/get/" + id)).data;
export const createPlan = async (data) =>
  (await api.post("/rencana/add", data)).data;
export const updatePlan = async (id, data) =>
  (await api.put("/rencana/edit/" + id, data)).data;
export const deletePlan = async (id) =>
  (await api.delete("/rencana/delete/" + id)).data;
export const assignPlan = async (id, is_assigned) =>
  (await api.put("/rencana/assign/" + id, { is_assigned })).data.data;
export async function downloadPlan(id, name) {
  const response = await api.get("/rencana/download/" + id, {
    responseType: "blob",
    timeout: 120000,
  });
  const url = URL.createObjectURL(response.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = displayFileName(name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const displayFileName = (name) =>
  (name || "")
    .split("/")
    .pop()
    .replace(/^[\da-f-]{36}--/i, "");
export const transferPlan = async (id, owner_id) =>
  (await api.put("/rencana/owner/" + id, { owner_id })).data;
export const listReminders = async () =>
  (await api.get("/rencana/reminders")).data;
