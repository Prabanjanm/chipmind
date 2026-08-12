import { useCallback, useRef, useState } from "react";
import { UploadCloud, FileCode2 } from "lucide-react";
import clsx from "clsx";

const ACCEPTED_EXTENSIONS = [".v", ".sv", ".vh", ".svh", ".vhd", ".vhdl"];

interface UploadDropzoneProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}

function isAccepted(filename: string): boolean {
  const lower = filename.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function UploadDropzone({ onFileSelected, disabled }: UploadDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];
      if (!isAccepted(file.name)) {
        setRejected(
          `"${file.name}" is not a supported RTL file (.v, .sv, .vh, .vhd)`,
        );
        return;
      }
      setRejected(null);
      onFileSelected(file);
    },
    [onFileSelected],
  );

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) handleFiles(e.dataTransfer.files);
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        className={clsx(
          "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-8 py-16 text-center transition-colors",
          dragging
            ? "border-[var(--color-cyan)] bg-[var(--color-cyan-soft)]"
            : "border-[var(--color-border-default)] bg-[var(--color-bg-panel)]/50 hover:border-[var(--color-border-strong)]",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <div className="rounded-full bg-[var(--color-cyan-soft)] p-4">
          {dragging ? (
            <FileCode2 size={28} className="text-[var(--color-cyan)]" />
          ) : (
            <UploadCloud size={28} className="text-[var(--color-cyan)]" />
          )}
        </div>
        <div className="text-base font-medium text-[var(--color-text-primary)]">
          Upload RTL Design
        </div>
        <div className="text-sm text-[var(--color-text-tertiary)]">
          Drag &amp; drop your RTL file here
        </div>
        <div className="text-xs text-[var(--color-text-tertiary)]">OR</div>
        <button
          type="button"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          className="rounded-md border border-[var(--color-cyan)]/40 bg-[var(--color-cyan-soft)] px-4 py-2 text-sm font-medium text-[var(--color-cyan)] hover:bg-[var(--color-cyan)]/20"
        >
          Select File
        </button>
        <div className="mt-1 text-[11px] text-[var(--color-text-tertiary)]">
          Supported: {ACCEPTED_EXTENSIONS.join("  ·  ")}
        </div>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={ACCEPTED_EXTENSIONS.join(",")}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {rejected && (
        <div className="mt-2 text-xs text-[var(--color-red)]">{rejected}</div>
      )}
    </div>
  );
}
