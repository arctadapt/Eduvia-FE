export const DEPARTMENTS = [
  "MPLB",
  "PPLG",
  "TKJ",
  "DKV",
  "HR",
  "TM",
  "TKRO",
  "TBSM",
];
export const CLASSES = ["Kelas X", "Kelas XI", "Kelas XII"];
export const FILE_ACCEPT =
  ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.zip,.odt,.odp,.ods";
export function validateAttachment(file) {
  if (!file) return "";
  if (file.size > 20 * 1024 * 1024) return "Ukuran file maksimal 20 MB.";
  if (
    !FILE_ACCEPT.split(",").some((ext) => file.name.toLowerCase().endsWith(ext))
  )
    return "Format lampiran tidak didukung.";
  return "";
}
