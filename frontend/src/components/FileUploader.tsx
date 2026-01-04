import { useState, type DragEvent, type ChangeEvent } from "react";
import { uploadFile } from "../services/api";
import "./FileUploader.css";

interface FileUploaderProps {
  onUploadSuccess: () => void;
}

export function FileUploader({ onUploadSuccess }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const supportedFormats = [".pdf", ".txt", ".docx", ".md"];
  const maxSizeMB = 10;

  const validateFile = (file: File): string | null => {
    const extension = "." + file.name.split(".").pop()?.toLowerCase();
    if (!supportedFormats.includes(extension)) {
      return `サポートされていないファイル形式です。対応形式: ${supportedFormats.join(
        ", "
      )}`;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `ファイルサイズが大きすぎます。最大${maxSizeMB}MBまでです。`;
    }
    return null;
  };

  const handleFile = async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(null);

    try {
      await uploadFile(file);
      setSuccess(`「${file.name}」を登録しました`);
      onUploadSuccess();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "アップロードに失敗しました"
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  return (
    <div className="file-uploader">
      {error && (
        <div className="upload-error">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          {error}
        </div>
      )}

      {success && (
        <div className="upload-success">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
          {success}
        </div>
      )}

      <div
        className={`drop-zone ${isDragging ? "dragging" : ""} ${
          isUploading ? "uploading" : ""
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <svg
          className="upload-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
        </svg>

        {isUploading ? (
          <div className="uploading-state">
            <div className="loading-spinner" />
            <p>アップロード中...</p>
          </div>
        ) : (
          <>
            <p className="drop-text">
              ファイルをドラッグ&ドロップ
              <br />
              または
            </p>
            <label className="file-select-button">
              <input
                type="file"
                accept={supportedFormats.join(",")}
                onChange={handleFileSelect}
                disabled={isUploading}
              />
              ファイルを選択
            </label>
            <p className="supported-formats">
              対応形式:{" "}
              {supportedFormats.map((f) => f.toUpperCase()).join(", ")}
              <br />
              最大サイズ: {maxSizeMB}MB
            </p>
          </>
        )}
      </div>
    </div>
  );
}
