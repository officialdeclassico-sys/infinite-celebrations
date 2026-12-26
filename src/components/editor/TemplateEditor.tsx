import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useAuth} from '../../context/AuthContext';
import {
  saveLocalEditorDesign,
  syncDesignMetadataToFirestore,
} from '../../lib/editorRepository';
import {exportDesignFromElement} from '../../utils/editorExport';
import {
  applyBackgroundColorToDocument,
  applyElementColorToDocument,
  applyTextColorToDocument,
  createTextElement,
} from '../../utils/editorPresets';
import type {
  AudioConfig,
  CanvasElement,
  DesignDocument,
  EditorTab,
  ExportFormat,
  ExportQuality,
  ImageElement,
  TextElement,
  UploadedMediaAsset,
  VideoElement,
} from '../../utils/editorTypes';
import {AudioPanel} from './AudioPanel';
import {DesignCanvas} from './DesignCanvas';
import {DownloadManager} from './DownloadManager';
import {EditDrawer} from './EditDrawer';
import {EditorBottomNavigation} from './EditorBottomNavigation';
import {EditorHeader} from './EditorHeader';
import {PhotoPanel} from './PhotoPanel';
import {PreviewPanel} from './PreviewPanel';
import {useUndoRedoManager} from './UndoRedoManager';
import {VideoPanel} from './VideoPanel';

interface TemplateEditorProps {
  initialDocument: DesignDocument;
  onBack: () => void;
  onSavedMoment?: () => void;
}

export const TemplateEditor: React.FC<TemplateEditorProps> = ({
  initialDocument,
  onBack,
}) => {
  const {user} = useAuth();
  const userId = user?.uid ?? null;

  const history = useUndoRedoManager<DesignDocument>(initialDocument, 45);
  const docState = history.value;

  const [activeTab, setActiveTab] = useState<EditorTab>('edit');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(() => {
    const firstText = initialDocument.elements.find((e) => e.type === 'text' && e.id === 'txt-headline');
    return firstText?.id ?? initialDocument.elements.find((e) => e.type === 'text')?.id ?? null;
  });
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportResult, setExportResult] = useState<{
    success: boolean;
    fileName?: string;
    error?: string;
  } | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'offline' | null>('saved');

  const canvasExportRef = useRef<HTMLDivElement | null>(null);
  const lastAutosaveVersionRef = useRef<string>(initialDocument.updatedAt);

  // Sync reset only when switching to a completely different template ID
  useEffect(() => {
    history.reset(initialDocument);
    setSelectedElementId(
      initialDocument.elements.find((e) => e.id === 'txt-headline')?.id ??
        initialDocument.elements.find((e) => e.type === 'text')?.id ??
        null,
    );
    setEditingTextId(null);
    lastAutosaveVersionRef.current = initialDocument.updatedAt;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDocument.templateId]);

  // Debounced autosave (localStorage immediately after 1s + Firestore metadata when signed in)
  useEffect(() => {
    if (docState.updatedAt === lastAutosaveVersionRef.current) return;
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      const localSaved = saveLocalEditorDesign(docState, userId);
      lastAutosaveVersionRef.current = docState.updatedAt;
      if (userId) {
        void syncDesignMetadataToFirestore(docState).then((res) => {
          setSaveStatus(res.synced ? 'saved' : 'offline');
        });
      } else {
        setSaveStatus(localSaved ? 'saved' : 'offline');
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [docState, userId]);

  const selectedElement =
    docState.elements.find((el) => el.id === selectedElementId) ?? null;

  const touchDoc = useCallback((next: DesignDocument): DesignDocument => ({
    ...next,
    updatedAt: new Date().toISOString(),
  }), []);

  const handlePreviewUpdate = useCallback(
    (id: string, patch: Partial<CanvasElement>) => {
      history.preview((prev) => ({
        ...prev,
        elements: prev.elements.map((el) =>
          el.id === id ? ({...el, ...patch} as CanvasElement) : el,
        ),
      }));
    },
    [history],
  );

  const handleCommitUpdate = useCallback(
    (id: string, patch: Partial<CanvasElement>) => {
      history.commit((prev) =>
        touchDoc({
          ...prev,
          elements: prev.elements.map((el) =>
            el.id === id ? ({...el, ...patch} as CanvasElement) : el,
          ),
        }),
      );
    },
    [history, touchDoc],
  );

  const handleUpdateText = useCallback(
    (patch: Partial<TextElement>) => {
      const targetId =
        selectedElement?.type === 'text'
          ? selectedElement.id
          : docState.elements.find((el) => el.type === 'text')?.id;
      if (!targetId) return;
      handleCommitUpdate(targetId, patch);
    },
    [selectedElement, docState.elements, handleCommitUpdate],
  );

  const handleAddTextBox = useCallback(() => {
    const id = `txt-${Date.now().toString(36)}`;
    const maxZ = docState.elements.reduce((max, el) => Math.max(max, el.zIndex), 20);
    const newEl = createTextElement({
      id,
      name: 'New Text Box',
      content: 'Tap twice to edit',
      x: 18,
      y: 44,
      width: 64,
      height: 10,
      fontFamily: 'Poppins',
      fontSize: 18,
      fontWeight: 700,
      bold: true,
      color: '#FFFFFF',
      textShadow: '0 2px 8px rgba(16, 35, 66, 0.35)',
      zIndex: maxZ + 1,
    });
    history.commit((prev) =>
      touchDoc({
        ...prev,
        elements: [...prev.elements, newEl],
      }),
    );
    setSelectedElementId(id);
    setEditingTextId(id);
  }, [docState.elements, history, touchDoc]);

  const handleApplyTextColor = useCallback(
    (hex: string) => {
      history.commit((prev) =>
        applyTextColorToDocument(prev, selectedElementId, hex),
      );
    },
    [history, selectedElementId],
  );

  const handleApplyElementColor = useCallback(
    (hex: string) => {
      history.commit((prev) =>
        applyElementColorToDocument(prev, selectedElementId, hex),
      );
    },
    [history, selectedElementId],
  );

  const handleApplyBackgroundColor = useCallback(
    (hex: string) => {
      history.commit((prev) => applyBackgroundColorToDocument(prev, hex));
    },
    [history],
  );

  const handleDeleteElement = useCallback(
    (id: string) => {
      history.commit((prev) =>
        touchDoc({
          ...prev,
          elements: prev.elements.filter((el) => el.id !== id),
        }),
      );
      setSelectedElementId((curr) => (curr === id ? null : curr));
      setEditingTextId((curr) => (curr === id ? null : curr));
    },
    [history, touchDoc],
  );

  const handleDuplicateElement = useCallback(
    (id: string) => {
      const target = docState.elements.find((el) => el.id === id);
      if (!target) return;
      const maxZ = docState.elements.reduce((max, el) => Math.max(max, el.zIndex), 10);
      const copyId = `${target.type}-${Date.now().toString(36)}`;
      const cloned: CanvasElement = {
        ...target,
        id: copyId,
        name: `${target.name} Copy`,
        x: Math.min(82, target.x + 4),
        y: Math.min(84, target.y + 4),
        zIndex: maxZ + 1,
        locked: false,
      };
      history.commit((prev) =>
        touchDoc({
          ...prev,
          elements: [...prev.elements, cloned],
        }),
      );
      setSelectedElementId(copyId);
    },
    [docState.elements, history, touchDoc],
  );

  const handleBringForward = useCallback(
    (id: string) => {
      const maxZ = docState.elements.reduce((max, el) => Math.max(max, el.zIndex), 10);
      handleCommitUpdate(id, {zIndex: maxZ + 1});
    },
    [docState.elements, handleCommitUpdate],
  );

  const handleAddImage = useCallback(
    (asset: UploadedMediaAsset) => {
      const maxZ = docState.elements.reduce((max, el) => Math.max(max, el.zIndex), 10);
      const imgId = `img-${Date.now().toString(36)}`;
      const newImage: ImageElement = {
        id: imgId,
        type: 'image',
        name: asset.name,
        src: asset.url,
        alt: asset.name,
        x: 24,
        y: 28,
        width: 52,
        height: 40,
        rotation: 0,
        opacity: 1,
        zIndex: maxZ + 1,
        fit: 'cover',
        cropX: 50,
        cropY: 50,
        frameStyle: 'polaroid',
        frameColor: '#FFFFFF',
        borderRadius: 6,
      };
      history.commit((prev) =>
        touchDoc({
          ...prev,
          elements: [...prev.elements, newImage],
          uploadedAssets: [asset, ...prev.uploadedAssets.slice(0, 19)],
        }),
      );
      setSelectedElementId(imgId);
    },
    [docState.elements, history, touchDoc],
  );

  const handleReplaceImage = useCallback(
    (imageId: string, src: string, alt: string) => {
      history.commit((prev) =>
        touchDoc({
          ...prev,
          elements: prev.elements.map((el) =>
            el.id === imageId && el.type === 'image' ? {...el, src, alt} : el,
          ),
        }),
      );
    },
    [history, touchDoc],
  );

  const handleAddVideo = useCallback(
    (asset: UploadedMediaAsset) => {
      const maxZ = docState.elements.reduce((max, el) => Math.max(max, el.zIndex), 10);
      const vidId = `vid-${Date.now().toString(36)}`;
      const newVideo: VideoElement = {
        id: vidId,
        type: 'video',
        name: asset.name,
        nameLabel: asset.name,
        src: asset.url,
        x: 20,
        y: 30,
        width: 60,
        height: 36,
        rotation: 0,
        opacity: 1,
        zIndex: maxZ + 1,
        muted: true,
        loop: true,
        autoplay: true,
        fit: 'cover',
        borderRadius: 10,
      };
      history.commit((prev) =>
        touchDoc({
          ...prev,
          elements: [...prev.elements, newVideo],
          uploadedAssets: [asset, ...prev.uploadedAssets.slice(0, 19)],
        }),
      );
      setSelectedElementId(vidId);
    },
    [docState.elements, history, touchDoc],
  );

  const handleUpdateAudio = useCallback(
    (audio: AudioConfig) => {
      history.commit((prev) => touchDoc({...prev, audio}));
    },
    [history, touchDoc],
  );

  const handleAddAudioAsset = useCallback(
    (asset: UploadedMediaAsset) => {
      history.commit((prev) =>
        touchDoc({
          ...prev,
          uploadedAssets: [asset, ...prev.uploadedAssets.slice(0, 19)],
        }),
      );
    },
    [history, touchDoc],
  );

  const handleExport = useCallback(
    async (format: ExportFormat, quality: ExportQuality) => {
      const node = canvasExportRef.current;
      if (!node) return;
      setIsExporting(true);
      setExportResult(null);
      setEditingTextId(null);

      // Save latest changes immediately on export
      saveLocalEditorDesign(docState, userId);

      // Wait one paint so selection border is cleanly hidden by data-export-ignore
      await new Promise((r) => window.requestAnimationFrame(() => r(undefined)));
      const result = await exportDesignFromElement({
        node,
        fileNameBase: docState.title,
        format,
        quality,
      });
      setExportResult(result);
      setIsExporting(false);
    },
    [docState, userId],
  );

  // Keyboard shortcuts (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Delete, Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !isTyping) {
        e.preventDefault();
        if (e.shiftKey) {
          history.redo();
        } else {
          history.undo();
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y' && !isTyping) {
        e.preventDefault();
        history.redo();
        return;
      }

      if (e.key === 'Escape') {
        if (isDownloadOpen) {
          setIsDownloadOpen(false);
        } else if (activeTab === 'preview') {
          setActiveTab('edit');
        } else {
          setEditingTextId(null);
          setSelectedElementId(null);
        }
        return;
      }

      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        !isTyping &&
        selectedElementId &&
        !selectedElement?.locked
      ) {
        e.preventDefault();
        handleDeleteElement(selectedElementId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    handleDeleteElement,
    history,
    isDownloadOpen,
    selectedElement?.locked,
    selectedElementId,
  ]);

  const handleOpenDownload = () => {
    setExportResult(null);
    setIsDownloadOpen(true);
  };

  return (
    <div
      data-screen="template-editor"
      data-template-id={docState.templateId}
      className="editor-shell flex h-[100dvh] w-full flex-col overflow-hidden"
    >
      {/* Top Header */}
      <EditorHeader
        title={docState.title}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        saveStatus={saveStatus}
        onBack={() => {
          saveLocalEditorDesign(docState, userId);
          onBack();
        }}
        onUndo={history.undo}
        onRedo={history.redo}
      />

      {/* Dynamic Canvas Workspace (always stays visible above attached drawer) */}
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 py-1 sm:py-2.5">
        <DesignCanvas
          document={docState}
          selectedElementId={selectedElementId}
          editingTextId={editingTextId}
          interactive
          exportRef={canvasExportRef}
          className="h-full w-full"
          onSelectElement={setSelectedElementId}
          onStartEditText={(id) => {
            setSelectedElementId(id);
            setEditingTextId(id);
          }}
          onEndEditText={() => setEditingTextId(null)}
          onPreviewUpdate={handlePreviewUpdate}
          onCommitUpdate={handleCommitUpdate}
          onDeleteElement={handleDeleteElement}
          onDuplicateElement={handleDuplicateElement}
          onBringForward={handleBringForward}
        />
      </main>

      {/* Attached Bottom Drawer / Contextual Tool Panel (flush directly above bottom nav) */}
      {activeTab === 'edit' ? (
        <EditDrawer
          document={docState}
          selectedElement={selectedElement}
          onAddTextBox={handleAddTextBox}
          onUpdateText={handleUpdateText}
          onApplyTextColor={handleApplyTextColor}
          onApplyElementColor={handleApplyElementColor}
          onApplyBackgroundColor={handleApplyBackgroundColor}
        />
      ) : null}

      {activeTab === 'photo' ? (
        <PhotoPanel
          document={docState}
          selectedImage={selectedElement?.type === 'image' ? selectedElement : null}
          onAddImage={handleAddImage}
          onReplaceImage={handleReplaceImage}
          onUpdateImage={(id, patch) => handleCommitUpdate(id, patch)}
          onDeleteImage={handleDeleteElement}
        />
      ) : null}

      {activeTab === 'video' ? (
        <VideoPanel
          document={docState}
          selectedVideo={selectedElement?.type === 'video' ? selectedElement : null}
          onAddVideo={handleAddVideo}
          onUpdateVideo={(id, patch) => handleCommitUpdate(id, patch)}
          onDeleteVideo={handleDeleteElement}
        />
      ) : null}

      {activeTab === 'audio' ? (
        <AudioPanel
          document={docState}
          onUpdateAudio={handleUpdateAudio}
          onAddAudioAsset={handleAddAudioAsset}
        />
      ) : null}

      {/* Fixed Flush Bottom Navigation */}
      <EditorBottomNavigation
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenDownload={handleOpenDownload}
        isExporting={isExporting}
      />

      {/* Full-Screen Preview Mode */}
      {activeTab === 'preview' ? (
        <PreviewPanel
          document={docState}
          onReturnToEdit={() => setActiveTab('edit')}
          onOpenDownload={handleOpenDownload}
        />
      ) : null}

      {/* Download / Export Modal */}
      {isDownloadOpen ? (
        <DownloadManager
          title={docState.title}
          isExporting={isExporting}
          lastResult={exportResult}
          onExport={(format, quality) => void handleExport(format, quality)}
          onClose={() => setIsDownloadOpen(false)}
        />
      ) : null}
    </div>
  );
};
