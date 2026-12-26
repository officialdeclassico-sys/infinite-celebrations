import React, {useEffect, useState} from 'react';
import {ArrowLeft, Download, Music, Pause, Play} from 'lucide-react';
import {editorAudioController} from '../../utils/editorAudio';
import type {DesignDocument} from '../../utils/editorTypes';
import {DesignCanvas} from './DesignCanvas';

interface PreviewPanelProps {
  document: DesignDocument;
  onReturnToEdit: () => void;
  onOpenDownload: () => void;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  document,
  onReturnToEdit,
  onOpenDownload,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    return () => {
      editorAudioController.stop();
    };
  }, []);

  const handleToggleAudio = async () => {
    if (!document.audio.trackId) return;
    if (isPlayingAudio) {
      editorAudioController.stop();
      setIsPlayingAudio(false);
    } else {
      await editorAudioController.play(
        document.audio.trackId,
        document.audio.src,
        document.audio.volume,
      );
      setIsPlayingAudio(true);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Design preview"
      className="fixed inset-0 z-50 flex flex-col bg-[#0D1E38]/92 backdrop-blur-md"
    >
      <header className="flex h-[56px] shrink-0 items-center justify-between px-4 text-white">
        <button
          type="button"
          onClick={() => {
            editorAudioController.stop();
            onReturnToEdit();
          }}
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-white/15 px-3 py-1.5 text-[12.5px] font-bold text-white hover:bg-white/25"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Editing
        </button>

        <button
          type="button"
          onClick={onOpenDownload}
          className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#0B7AF4] px-3.5 py-1.5 text-[12.5px] font-bold text-white shadow hover:bg-[#0867D4]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download
        </button>
      </header>

      <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6">
        <DesignCanvas
          document={document}
          selectedElementId={null}
          editingTextId={null}
          interactive={false}
          className="h-full w-full"
          onSelectElement={() => undefined}
          onStartEditText={() => undefined}
          onEndEditText={() => undefined}
          onPreviewUpdate={() => undefined}
          onCommitUpdate={() => undefined}
          onDeleteElement={() => undefined}
          onDuplicateElement={() => undefined}
          onBringForward={() => undefined}
        />
      </div>

      {document.audio.trackId ? (
        <div className="flex shrink-0 items-center justify-center pb-[calc(18px+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => void handleToggleAudio()}
            className="inline-flex items-center gap-2 rounded-[10px] bg-white/15 px-4 py-2 text-[12px] font-bold text-white hover:bg-white/25"
          >
            {isPlayingAudio ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            <Music className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
            <span>{document.audio.title ?? 'Selected Audio'}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
};
