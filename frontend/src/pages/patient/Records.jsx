import { useEffect, useRef, useState } from "react";
import {
  FiUpload,
  FiFileText,
  FiImage,
  FiDownload,
  FiEye,
  FiTrash2,
} from "react-icons/fi";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Modal from "../../components/ui/Modal.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  listRecords,
  uploadRecord,
  deleteRecord,
} from "../../services/recordApi.js";
import { extractError } from "../../services/api.js";
import { useToast } from "../../context/ToastContext.jsx";

const API_ORIGIN =
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
    /\/api\/?$/,
    ""
  );

function fileIconFor(mime = "") {
  return mime.startsWith("image/") ? FiImage : FiFileText;
}

function prettySize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function PatientRecords() {
  const toast = useToast();
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileRef = useRef();

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listRecords(user._id);
      setList(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", file.name.replace(/\.[^.]+$/, ""));
    fd.append("category", file.type.startsWith("image/") ? "Scan" : "Report");

    setUploading(true);
    try {
      const newRec = await uploadRecord(fd);
      setList((l) => [newRec, ...l]);
      toast.success("Record uploaded");
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this record?")) return;
    try {
      await deleteRecord(id);
      setList((l) => l.filter((r) => r._id !== id));
      toast.success("Record deleted");
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <>
      <PageHeader
        title="My medical records"
        subtitle="All your reports and scans in one place"
        actions={
          <>
            <input
              type="file"
              ref={fileRef}
              onChange={onFile}
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
            />
            <button
              className="btn-primary"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              <FiUpload /> {uploading ? "Uploading..." : "Upload record"}
            </button>
          </>
        }
      />

      {loading && <Loader />}
      <ErrorBanner message={error} onRetry={load} />

      {!loading && !error && list.length === 0 && (
        <EmptyState
          title="No records yet"
          hint="Upload a lab report, scan or prescription to get started."
        />
      )}

      {!loading && !error && list.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((r) => {
            const Icon = fileIconFor(r.mimeType);
            const href = `${API_ORIGIN}${r.fileUrl}`;
            return (
              <div key={r._id} className="card p-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-900 truncate">
                      {r.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {r.category} · {prettySize(r.size)}
                    </div>
                  </div>
                </div>
                <div className="mt-4 text-xs text-slate-500">
                  Uploaded{" "}
                  {new Date(r.createdAt).toLocaleDateString()} ·{" "}
                  {r.uploadedBy?.name || "You"}
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => setPreview({ ...r, href })}
                    className="btn-ghost flex-1"
                  >
                    <FiEye /> Preview
                  </button>
                  <a
                    href={href}
                    download={r.fileName}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary flex-1"
                  >
                    <FiDownload /> Open
                  </a>
                  <button
                    onClick={() => remove(r._id)}
                    className="btn-ghost !px-3 hover:!text-rose-600"
                    aria-label="Delete"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.title}
        footer={
          <>
            {preview && (
              <a
                href={preview.href}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost"
              >
                Open in new tab
              </a>
            )}
            <button className="btn-primary" onClick={() => setPreview(null)}>
              Close
            </button>
          </>
        }
      >
        {preview && (
          <div className="h-80 rounded-xl bg-slate-100 overflow-hidden">
            {preview.mimeType?.startsWith("image/") ? (
              <img
                src={preview.href}
                alt={preview.title}
                className="w-full h-full object-contain"
              />
            ) : (
              <iframe
                src={preview.href}
                title={preview.title}
                className="w-full h-full border-0"
              />
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
