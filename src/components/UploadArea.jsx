/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FiFileText, FiRefreshCw, FiUploadCloud, FiX } from "react-icons/fi";

const UploadArea = ({
  onFileUpload,
  onFileError,
  selectedFile,
  isSubmitting,
}) => {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!selectedFile || typeof URL.createObjectURL !== "function") {
      setPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
    },
    multiple: false,
    maxFiles: 1,
    disabled: isSubmitting,
    onDrop: (acceptedFiles, fileRejections) => {
      if (acceptedFiles.length > 0) {
        onFileUpload(acceptedFiles[0]);
      } else if (fileRejections.length > 0) {
        onFileError("Choose a PNG or JPEG image.");
      }
    },
  });

  return (
    <div>
      <div
        {...getRootProps({
          className: `group relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed p-6 text-center transition-all duration-300 sm:p-8 ${
            isDragActive
              ? "border-backgroundColor bg-mint/50 shadow-glow"
              : "border-slate-300 bg-slate-50/60 hover:border-backgroundColor hover:bg-mint/30"
          } ${isSubmitting ? "cursor-not-allowed opacity-50" : ""}`,
        })}
      >
        <input {...getInputProps()} />
        <span
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-2xl text-backgroundColor transition-transform duration-300 ${
            isDragActive ? "-translate-y-1 scale-110" : "group-hover:-translate-y-1"
          }`}
        >
          <FiUploadCloud aria-hidden="true" />
        </span>
        <p className="mt-4 font-semibold text-ink">
          {isDragActive ? "Drop the X-ray here" : "Drag an X-ray here or browse"}
        </p>
        <p className="mt-1 text-sm text-slate-500">PNG or JPEG</p>
        <p className="mt-3 text-xs text-slate-400">
          One image only · high resolution recommended
        </p>
      </div>

      {selectedFile && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
          <span className="flex min-w-0 items-center gap-3">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Selected X-ray preview"
                className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
              />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mint text-backgroundColor">
                <FiFileText aria-hidden="true" />
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate font-medium text-ink">
                {selectedFile.name}
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                <FiRefreshCw size={11} aria-hidden="true" />
                Click the upload area to replace
              </span>
            </span>
          </span>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={(event) => {
              event.stopPropagation();
              onFileUpload(null);
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium text-red-600 transition hover:bg-red-50 hover:underline disabled:opacity-50"
          >
            <FiX aria-hidden="true" />
            Remove
          </button>
        </div>
      )}
    </div>
  );
};

export default UploadArea;
