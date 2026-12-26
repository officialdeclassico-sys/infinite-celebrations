import React, {useState} from 'react';
import {Check, Download, FileText, Image as ImageIcon, Loader2, X} from 'lucide-react';
import type {ExportFormat, ExportQuality} from '../../utils/editorTypes';

interface DownloadManagerProps {
  title: string;
  isExporting: boolean;
  lastResult: {success: boolean; fileName?: string; error?: string} | null;
  onExport: (format: ExportFormat, quality: ExportQuality) => void;
  onClose: () => void;
}

const FORMAT_OPTIONS: Array<{
  id: ExportFormat;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
}> = [
  {id: 'png', label: 'PNG', subtitle: 'Sharp & crisp graphics', icon: <ImageIcon className="h-4 w-4" aria-hidden="true" />},
  {id: 'jpeg', label: 'JPEG', subtitle: 'Small file for sharing', icon: <ImageIcon className="h-4 w-4" aria-hidden="true" />},
  {id: 'pdf', label: 'PDF', subtitle: 'Ready to print', icon: <FileText className="h-4 w-4" aria-hidden="true" />},
];

const QUALITY_OPTIONS: Array<{id: ExportQuality; label: string; desc: string}> = [
  {id: 'standard', label: 'Standard', desc: '2× resolution'},
  {id: 'high', label: 'High', desc: '3× crisp print'},
  {id: 'ultra', label: 'Ultra', desc: '4× maximum'},
];

export const DownloadManager: React.FC<DownloadManagerProps> = ({
  title,
  isExporting,
  lastResult,
  onExport,
  onClose,
}) => {
  const [format, setFormat] = useState<ExportFormat>('png');
  const [quality, setQuality] = useState<ExportQuality>('high');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Download design"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#102342]/45 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-[22px] border border-white/90 bg-gradient-to-b from-[#F5FAFF] to-[#E8F1FC] p-4 pb-[calc(18px+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[22px] sm:pb-5"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-extrabold text-[#0851C9]">Download Design</h2>
            <p className="text-[11.5px] font-medium text-[#4C6282] truncate max-w-[260px]">
              {title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close download dialog"
            className="editor-icon-btn flex h-8 w-8 items-center justify-center rounded-full"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3">
          {/* Format selector */}
          <div className="space-y-1.5">
            <span className="text-[11.5px] font-extrabold text-[#0A58CC]">File Format</span>
            <div className="grid grid-cols-3 gap-2">
              {FORMAT_OPTIONS.map((opt) => {
                const active = format === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFormat(opt.id)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-[10px] border px-2 py-2.5 text-center transition-colors ${
                      active
                        ? 'border-[#0B7AF4] bg-[#DCEEFF] text-[#0550C2]'
                        : 'border-[#D4E6FA] bg-white/85 text-[#102342] hover:bg-white'
                    }`}
                  >
                    {opt.icon}
                    <span className="text-[12.5px] font-extrabold">{opt.label}</span>
                    <span className="text-[9.5px] font-medium text-[#4C6282] leading-tight">
                      {opt.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quality selector */}
          <div className="space-y-1.5">
            <span className="text-[11.5px] font-extrabold text-[#0A58CC]">Quality</span>
            <div className="grid grid-cols-3 gap-2">
              {QUALITY_OPTIONS.map((opt) => {
                const active = quality === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setQuality(opt.id)}
                    className={`rounded-[9px] border px-2 py-2 text-center transition-colors ${
                      active
                        ? 'border-[#0B7AF4] bg-[#DCEEFF] text-[#0550C2]'
                        : 'border-[#D4E6FA] bg-white/85 text-[#102342] hover:bg-white'
                    }`}
                  >
                    <p className="text-[11.5px] font-extrabold">{opt.label}</p>
                    <p className="text-[9.5px] font-medium text-[#4C6282]">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {lastResult?.success ? (
            <div
              role="status"
              className="flex items-center gap-2 rounded-[10px] border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-[11.5px] font-bold text-[#15803D]"
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Downloaded {lastResult.fileName}</span>
            </div>
          ) : null}

          {lastResult && !lastResult.success ? (
            <div
              role="alert"
              className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[11.5px] font-bold text-[#B91C1C]"
            >
              {lastResult.error}
            </div>
          ) : null}

          <button
            type="button"
            disabled={isExporting}
            onClick={() => onExport(format, quality)}
            className="flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#0B7AF4] text-[13px] font-extrabold text-white shadow-md transition-colors hover:bg-[#0867D4] active:scale-[0.99] disabled:opacity-65"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Exporting {format.toUpperCase()}...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" aria-hidden="true" />
                Download {format.toUpperCase()}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
