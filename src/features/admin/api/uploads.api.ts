import { api } from "@/core/api/client";
import { API_ENDPOINTS } from "@/core/api/endpoints";

export interface UploadFileInput {
  uri: string;
  name: string;
  type?: string;
  file?: Blob;
}

export interface UploadedFile {
  path?: string;
  url?: string;
  name?: string;
  [key: string]: unknown;
}

interface UploadResponse {
  success: boolean;
  data?: UploadedFile | UploadedFile[];
}

function toFormDataFile(file: UploadFileInput): Blob | { uri: string; name: string; type: string } {
  return file.file ?? { uri: file.uri, name: file.name, type: file.type ?? "application/octet-stream" };
}

export async function uploadFile(file: UploadFileInput): Promise<UploadedFile | undefined> {
  const form = new FormData();
  form.append("file", toFormDataFile(file) as unknown as Blob);
  const response = await api.post<UploadResponse>(API_ENDPOINTS.files.upload, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  if (!response.data.success) throw new Error("The file upload endpoint returned an unsuccessful response.");
  return Array.isArray(response.data.data) ? response.data.data[0] : response.data.data;
}

export async function uploadFiles(files: UploadFileInput[]): Promise<UploadedFile[]> {
  const form = new FormData();
  files.slice(0, 10).forEach((file) => form.append("files", toFormDataFile(file) as unknown as Blob));
  const response = await api.post<UploadResponse>(API_ENDPOINTS.files.uploadMultiple, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  if (!response.data.success) throw new Error("The multiple upload endpoint returned an unsuccessful response.");
  return Array.isArray(response.data.data) ? response.data.data : response.data.data ? [response.data.data] : [];
}

export async function deleteUploadedFile(filePath: string): Promise<void> {
  const response = await api.delete<{ success: boolean }>(API_ENDPOINTS.files.deleteFile, { data: { filePath } });
  if (!response.data.success) throw new Error("The delete file endpoint returned an unsuccessful response.");
}
