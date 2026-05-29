import { Button } from "@/components/ui/button";
import { Paperclip, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { ExternalBlob } from "../backend";

export interface UploadedFile {
  filename: string;
  blob: ExternalBlob;
}

interface FileUploadProps {
  value: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  accept?: string;
  maxFiles?: number;
  disabled?: boolean;
}

export function FileUpload({
  value,
  onChange,
  accept = "*/*",
  maxFiles = 5,
  disabled = false,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const processFiles = async (files: FileList | null) => {
    if (!files || disabled || uploading) return;
    const remaining = maxFiles - value.length;
    const toAdd = Array.from(files).slice(0, remaining);

    setUploading(true);
    try {
      const uploaded: UploadedFile[] = await Promise.all(
        toAdd.map(async (file) => {
          const bytes = new Uint8Array(await file.arrayBuffer());
          const blob = ExternalBlob.fromBytes(bytes);
          return { filename: file.name, blob };
        }),
      );
      onChange([...value, ...uploaded]);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const isDisabledOrUploading = disabled || uploading;

  return (
    <div className="space-y-2">
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-ocid="file_upload.dropzone"
        className={[
          "border-2 border-dashed rounded px-4 py-5 flex flex-col items-center gap-2 cursor-pointer transition-colors",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50",
          isDisabledOrUploading ? "opacity-50 pointer-events-none" : "",
        ].join(" ")}
      >
        <Upload className="w-5 h-5 text-muted-foreground" />
        <p className="text-sm text-muted-foreground text-center">
          {uploading ? (
            "Uploading…"
          ) : (
            <>
              Drag &amp; drop files here, or{" "}
              <span className="text-primary font-medium">click to browse</span>
            </>
          )}
        </p>
        <p className="text-xs text-muted-foreground">Up to {maxFiles} files</p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple
          className="sr-only"
          onChange={(e) => processFiles(e.target.files)}
          disabled={isDisabledOrUploading}
          data-ocid="file_upload.input"
        />
      </label>

      {value.length > 0 && (
        <ul className="space-y-1">
          {value.map((f, i) => (
            <li
              key={`${f.filename}-${i}`}
              className="flex items-center justify-between gap-2 px-3 py-1.5 bg-muted/40 rounded text-sm"
              data-ocid={`file_upload.item.${i + 1}`}
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <Paperclip className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="truncate text-foreground">{f.filename}</span>
              </span>
              {!disabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="w-5 h-5 shrink-0"
                  onClick={() => handleRemove(i)}
                  data-ocid={`file_upload.delete_button.${i + 1}`}
                >
                  <X className="w-3 h-3" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
