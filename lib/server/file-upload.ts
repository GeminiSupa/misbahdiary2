const ALLOWED_FILE_TYPES: Record<string, readonly string[]> = {
  "application/pdf": ["pdf"],
  "application/msword": ["doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export function validateLegalDocument(file: File): string | null {
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > MAX_UPLOAD_BYTES) {
    return `File size exceeds the 10MB limit. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`;
  }
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowedExtensions = ALLOWED_FILE_TYPES[file.type];
  if (!allowedExtensions || !allowedExtensions.includes(extension)) {
    return "Upload a PDF, Word document, JPEG, or PNG file with a matching file extension.";
  }
  return null;
}
