import * as DocumentPicker from "expo-document-picker";
import { FileUp, Trash2, UploadCloud } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AdminButton, AdminCard, AdminInput, AdminPage, ErrorBanner, EmptyState, PageIntro } from "@/components/admin/AdminPrimitives";
import { ADMIN_COLORS, adminStyles } from "@/components/admin/adminTheme";
import { deleteUploadedFile, uploadFile, uploadFiles, type UploadFileInput } from "@/features/admin/api/uploads.api";

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The file request could not be completed.";
}

export default function AdminFilesScreen() {
  const [selectedFiles, setSelectedFiles] = useState<UploadFileInput[]>([]);
  const [uploadedPaths, setUploadedPaths] = useState<string[]>([]);
  const [deletePath, setDeletePath] = useState("");
  const [busy, setBusy] = useState<"single" | "multiple" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const pick = async (multiple: boolean) => {
    const result = await DocumentPicker.getDocumentAsync({ type: "*/*", multiple, copyToCacheDirectory: true });
    if (result.canceled) return;
    setSelectedFiles(result.assets.slice(0, 10).map((asset) => ({ uri: asset.uri, name: asset.name, type: asset.mimeType, file: asset.file })));
    setError(null);
    setMessage(null);
  };

  const submitUpload = async (multiple: boolean) => {
    if (!selectedFiles.length) {
      setError("Choose at least one file first.");
      return;
    }
    try {
      setBusy(multiple ? "multiple" : "single");
      setError(null);
      const uploaded = multiple ? await uploadFiles(selectedFiles) : [await uploadFile(selectedFiles[0])];
      const paths = uploaded.filter((file): file is NonNullable<typeof file> => Boolean(file)).map((file) => String(file.path ?? file.url ?? file.name ?? "Uploaded file"));
      setUploadedPaths((current) => [...paths, ...current]);
      setMessage(`${paths.length || 1} file${paths.length === 1 ? "" : "s"} uploaded successfully.`);
      setSelectedFiles([]);
    } catch (uploadError) {
      setError(errorMessage(uploadError));
    } finally {
      setBusy(null);
    }
  };

  const removeUploadedFile = async () => {
    if (!deletePath.trim()) {
      setError("Enter the server file path to delete.");
      return;
    }
    try {
      setBusy("delete");
      setError(null);
      await deleteUploadedFile(deletePath.trim());
      setUploadedPaths((current) => current.filter((path) => path !== deletePath.trim()));
      setDeletePath("");
      setMessage("File deleted successfully.");
    } catch (deleteError) {
      setError(errorMessage(deleteError));
    } finally {
      setBusy(null);
    }
  };

  return <AdminPage><ScrollView contentContainerStyle={[adminStyles.pageScroll, styles.content]}><PageIntro eyebrow="Workspace" title="Files" description="Upload and remove files using the backend file service." /><Text style={styles.notice}>File operations use the authenticated API session. No mock files are shown.</Text>{error && <ErrorBanner message={error} />}{message && <Text style={styles.success}>{message}</Text>}<View style={styles.grid}><AdminCard style={styles.card}><View style={styles.heading}><UploadCloud size={18} color={ADMIN_COLORS.teal} /><Text style={adminStyles.sectionTitle}>Upload files</Text></View><Text style={styles.description}>The single-file endpoint uses the <Text style={styles.code}>file</Text> form field. Multiple upload uses repeated <Text style={styles.code}>files</Text> fields and supports up to 10 files.</Text><View style={styles.actions}><AdminButton variant="secondary" label="Choose one" onPress={() => void pick(false)} /><AdminButton variant="secondary" label="Choose multiple" onPress={() => void pick(true)} /></View>{selectedFiles.length ? <View style={styles.fileList}>{selectedFiles.map((file) => <Text key={`${file.uri}-${file.name}`} style={styles.fileName}>{file.name}</Text>)}<View style={styles.actions}><AdminButton label={busy === "single" ? "Uploading" : "Upload one"} disabled={Boolean(busy)} onPress={() => void submitUpload(false)} /><AdminButton label={busy === "multiple" ? "Uploading" : "Upload selected"} disabled={Boolean(busy)} onPress={() => void submitUpload(true)} /></View></View> : <EmptyState title="No files selected" description="Choose a file to prepare an upload." icon={<FileUp size={20} color={ADMIN_COLORS.teal} />} />}</AdminCard><AdminCard style={styles.card}><View style={styles.heading}><Trash2 size={18} color={ADMIN_COLORS.red} /><Text style={adminStyles.sectionTitle}>Delete a file</Text></View><Text style={styles.description}>Provide the server path returned by the upload endpoint.</Text><AdminInput value={deletePath} onChangeText={setDeletePath} placeholder="uploads/filename.jpg" accessibilityLabel="Server file path" /><AdminButton variant="danger" label={busy === "delete" ? "Deleting" : "Delete file"} disabled={Boolean(busy)} onPress={() => void removeUploadedFile()} />{uploadedPaths.length ? <View style={styles.uploaded}><Text style={styles.subheading}>Recently uploaded</Text>{uploadedPaths.map((path) => <Text key={path} style={styles.fileName}>{path}</Text>)}</View> : null}</AdminCard></View></ScrollView></AdminPage>;
}

const styles = StyleSheet.create({
  content: { maxWidth: 1120, width: "100%", alignSelf: "center" },
  notice: { color: ADMIN_COLORS.muted, fontSize: 11, marginBottom: 14 },
  success: { color: ADMIN_COLORS.green, fontSize: 11, fontWeight: "700", marginBottom: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  card: { flex: 1, minWidth: 320, padding: 20, gap: 13 },
  heading: { flexDirection: "row", alignItems: "center", gap: 8 },
  description: { color: ADMIN_COLORS.muted, fontSize: 11, lineHeight: 17 },
  code: { color: ADMIN_COLORS.ink, fontWeight: "800" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  fileList: { gap: 8 },
  fileName: { color: ADMIN_COLORS.ink, fontSize: 11, fontWeight: "700" },
  uploaded: { borderTopWidth: 1, borderTopColor: "#EDF1F1", paddingTop: 13, gap: 7 },
  subheading: { color: ADMIN_COLORS.ink, fontSize: 12, fontWeight: "800" },
});
