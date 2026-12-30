/* eslint-disable react/prop-types */
import { useDropzone } from "react-dropzone";

const UploadArea = ({
  onFileUpload,
  onFileError,
  selectedFile,
  isSubmitting,
}) => {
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
          className: `cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition ${
            isDragActive ? "border-teal-600 bg-teal-50" : "border-slate-300 hover:border-teal-500"
          } ${isSubmitting ? "cursor-not-allowed opacity-50" : ""}`,
        })}
      >
        <input {...getInputProps()} />
        <p className="font-medium text-slate-800">
          {isDragActive ? "Drop the X-ray here" : "Drag an X-ray here or browse"}
        </p>
        <p className="mt-1 text-sm text-slate-500">PNG or JPEG</p>
      </div>

      {selectedFile && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-4 py-3 text-sm">
          <span className="truncate text-slate-700">{selectedFile.name}</span>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onFileUpload(null)}
            className="shrink-0 font-medium text-red-700 hover:underline disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
};

export default UploadArea;
