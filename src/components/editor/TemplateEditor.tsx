import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useAuth} from '../../context/AuthContext';
import {
  loadDesignFromFirestore,
  saveLocalEditorDesign,
  syncDesignMetadataToFirestore,
} from '../../lib/editorRepository';
import {exportDesignFromElement} from '../../utils/editorExport';
import {
  addGameDocumentPage,
  addNewDocumentPage,
  commitActivePageSnapshot,
  deleteDocumentPage,
  duplicateDocumentPage,
  ensureDocumentPages,
  getPagesList,
  reorderDocumentPages,
  selectDocumentPage,
  setDocumentAudioScope,
  updateActivePageGameConfig,
} from '../../utils/editorPages';
import {
  applyBackgroundColorToDocument,
  applyElementColorToDocument,
  applyTextColorToDocument,
  createTextElement,
} from '../../utils/editorPresets';
import type {
  AudioConfig,
  AudioScope,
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
import {
  createDefaultBalloonGameConfig,
  createDefaultScratchGameConfig,
} from '../../utils/celebrationGames';
import {AudioPanel} from './AudioPanel';
import {BalloonBurstStage} from './BalloonBurstStage';
import {DesignCanvas} from './DesignCanvas';
import {DownloadManager} from './DownloadManager';
import {EditDrawer} from './EditDrawer';
import {EditorBottomNavigation} from './EditorBottomNavigation';
import {EditorHeader} from './EditorHeader';
import {PageSelector} from './PageSelector';
import {PhotoPanel} from './PhotoPanel';
import {PreviewPanel} from './PreviewPanel';
import {ScratchCardStage} from './ScratchCardStage';
import {useUndoRedoManager} from './UndoRedoManager';
import {VideoPanel} from './VideoPanel';

interface TemplateEditorProps {
  initialDocument: DesignDocument;
  onBack: () => void;
  onSavedMoment?: () => void;
}

function getDefaultSelectedElementId(doc: DesignDocument): string | null {
  const firstHeadline = doc.elements.find((e) => e.type === 'text' && e.id === 'txt-headline');
  return firstHeadline?.id ?? doc.elements.find((e) => e.type === 'text')?.id ?? null;
}

export const TemplateEditor: React.FC<TemplateEditorProps> = ({
  initialDocument,
  onBack,
}) => {
  const {user} = useAuth();
  const userId = user?.uid ?? null;

  const normalizeToFirstPage = useCallback((doc: DesignDocument): DesignDocument => {
    const ensured = ensureDocumentPages(doc);
    const firstPage = ensured.pages?.[0];
    return firstPage ? selectDocumentPage(ensured, firstPage.id) : ensured;
  }, []);

  const normalizedInitial = useMemo(
    () => normalizeToFirstPage(initialDocument),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialDocument.templateId],
  );

  const history = useUndoRedoManager<DesignDocument>(normalizedInitial, 45);
  const docState = history.value;

  const pages = useMemo(() => getPagesList(docState), [docState]);
  const activePageId = docState.activePageId ?? pages[0]?.id ?? 'page-1';
  const activePageIndex = Math.max(
    0,
    pages.findIndex((p) => p.id === activePageId),
  );
  const activePage = pages[activePageIndex] ?? pages[0];
  const activePageNumber = activePageIndex + 1;
  const audioScope: AudioScope = docState.audioScope ?? 'continuous';

  // Always open newly selected templates on their actual celebration experience (Page 1 Preview) first
  const [activeTab, setActiveTab] = useState<EditorTab | null>('preview');
  const [isPageSelectorOpen, setIsPageSelectorOpen] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(() =>
    getDefaultSelectedElementId(normalizedInitial),
  );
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
  const lastAutosaveVersionRef = useRef<string>(normalizedInitial.updatedAt);

  // Sync reset only when switching to a completely different template ID (always Page 1, Preview first)
  useEffect(() => {
    const nextDoc = normalizeToFirstPage(initialDocument);
    history.reset(nextDoc);
    setSelectedElementId(getDefaultSelectedElementId(nextDoc));
    setEditingTextId(null);
    setActiveTab('preview');
    setIsPageSelectorOpen(false);
    lastAutosaveVersionRef.current = nextDoc.updatedAt;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDocument.templateId]);

  // Hydrate persisted multi-page collection from Firestore when signed in (only if cloud is newer)
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void loadDesignFromFirestore(initialDocument.templateId).then((cloudDoc) => {
      if (cancelled || !cloudDoc || !cloudDoc.pages || cloudDoc.pages.length === 0) return;
      const localTs = Date.parse(lastAutosaveVersionRef.current) || 0;
      const cloudTs = Date.parse(cloudDoc.updatedAt) || 0;
      // Only hydrate if local has never been modified during this session and cloud is strictly newer
      if (cloudTs > localTs + 1500 && docState.updatedAt === lastAutosaveVersionRef.current) {
        const merged = normalizeToFirstPage({
          ...docState,
          pages: cloudDoc.pages,
          activePageId: cloudDoc.pages[0].id,
          audioScope: cloudDoc.audioScope ?? docState.audioScope,
          updatedAt: cloudDoc.updatedAt,
        });
        history.reset(merged);
        saveLocalEditorDesign(merged, userId);
        lastAutosaveVersionRef.current = merged.updatedAt;
        setSelectedElementId(null);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, initialDocument.templateId]);

  // Debounced autosave (localStorage immediately after 1s + Firestore metadata when signed in)
  useEffect(() => {
    if (docState.updatedAt === lastAutosaveVersionRef.current) return;
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      const synced = commitActivePageSnapshot(docState);
      const localSaved = saveLocalEditorDesign(synced, userId);
      lastAutosaveVersionRef.current = docState.updatedAt;
      if (userId) {
        void syncDesignMetadataToFirestore(synced).then((res) => {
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

  const touchAndSyncPage = useCallback((next: DesignDocument): DesignDocument => {
    const synced = commitActivePageSnapshot(next);
    return {
      ...synced,
      updatedAt: new Date().toISOString(),
    };
  }, []);

  const handlePreviewUpdate = useCallback(
    (id: string, patch: Partial<CanvasElement>) => {
      history.preview((prev) =>
        commitActivePageSnapshot({
          ...prev,
          elements: prev.elements.map((el) =>
            el.id === id ? ({...el, ...patch} as CanvasElement) : el,
          ),
        }),
      );
    },
    [history],
  );

  const handleCommitUpdate = useCallback(
    (id: string, patch: Partial<CanvasElement>) => {
      history.commit((prev) =>
        touchAndSyncPage({
          ...prev,
          elements: prev.elements.map((el) =>
            el.id === id ? ({...el, ...patch} as CanvasElement) : el,
          ),
        }),
      );
    },
    [history, touchAndSyncPage],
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
      touchAndSyncPage({
        ...prev,
        elements: [...prev.elements, newEl],
      }),
    );
    setSelectedElementId(id);
    setEditingTextId(id);
  }, [docState.elements, history, touchAndSyncPage]);

  const handleApplyTextColor = useCallback(
    (hex: string) => {
      history.commit((prev) =>
        touchAndSyncPage(applyTextColorToDocument(prev, selectedElementId, hex)),
      );
    },
    [history, selectedElementId, touchAndSyncPage],
  );

  const handleApplyElementColor = useCallback(
    (hex: string) => {
      history.commit((prev) =>
        touchAndSyncPage(applyElementColorToDocument(prev, selectedElementId, hex)),
      );
    },
    [history, selectedElementId, touchAndSyncPage],
  );

  const handleApplyBackgroundColor = useCallback(
    (hex: string) => {
      history.commit((prev) =>
        touchAndSyncPage(applyBackgroundColorToDocument(prev, hex)),
      );
    },
    [history, touchAndSyncPage],
  );

  const handleDeleteElement = useCallback(
    (id: string) => {
      history.commit((prev) =>
        touchAndSyncPage({
          ...prev,
          elements: prev.elements.filter((el) => el.id !== id),
        }),
      );
      setSelectedElementId((curr) => (curr === id ? null : curr));
      setEditingTextId((curr) => (curr === id ? null : curr));
    },
    [history, touchAndSyncPage],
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
        touchAndSyncPage({
          ...prev,
          elements: [...prev.elements, cloned],
        }),
      );
      setSelectedElementId(copyId);
    },
    [docState.elements, history, touchAndSyncPage],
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
        touchAndSyncPage({
          ...prev,
          elements: [...prev.elements, newImage],
          uploadedAssets: [asset, ...prev.uploadedAssets.slice(0, 19)],
        }),
      );
      setSelectedElementId(imgId);
    },
    [docState.elements, history, touchAndSyncPage],
  );

  const handleReplaceImage = useCallback(
    (imageId: string, src: string, alt: string) => {
      history.commit((prev) =>
        touchAndSyncPage({
          ...prev,
          elements: prev.elements.map((el) =>
            el.id === imageId && el.type === 'image' ? {...el, src, alt} : el,
          ),
        }),
      );
    },
    [history, touchAndSyncPage],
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
        touchAndSyncPage({
          ...prev,
          elements: [...prev.elements, newVideo],
          uploadedAssets: [asset, ...prev.uploadedAssets.slice(0, 19)],
        }),
      );
      setSelectedElementId(vidId);
    },
    [docState.elements, history, touchAndSyncPage],
  );

  const handleReplaceVideo = useCallback(
    (videoId: string, src: string, name: string) => {
      history.commit((prev) =>
        touchAndSyncPage({
          ...prev,
          elements: prev.elements.map((el) =>
            el.id === videoId && el.type === 'video'
              ? {...el, src, name, nameLabel: name}
              : el,
          ),
        }),
      );
    },
    [history, touchAndSyncPage],
  );

  const handleUpdateAudio = useCallback(
    (audio: AudioConfig) => {
      history.commit((prev) => touchAndSyncPage({...prev, audio}));
    },
    [history, touchAndSyncPage],
  );

  const handleChangeAudioScope = useCallback(
    (scope: AudioScope) => {
      history.commit((prev) => setDocumentAudioScope(prev, scope));
    },
    [history],
  );

  const handleAddAudioAsset = useCallback(
    (asset: UploadedMediaAsset) => {
      history.commit((prev) =>
        touchAndSyncPage({
          ...prev,
          uploadedAssets: [asset, ...prev.uploadedAssets.slice(0, 19)],
        }),
      );
    },
    [history, touchAndSyncPage],
  );

  // Multi-page handlers
  const handleSelectPage = useCallback(
    (pageId: string) => {
      if (pageId === activePageId) return;
      setEditingTextId(null);
      setSelectedElementId(null);
      history.commit((prev) => selectDocumentPage(prev, pageId));
    },
    [activePageId, history],
  );

  const handleAddPage = useCallback(() => {
    setEditingTextId(null);
    setSelectedElementId(null);
    history.commit((prev) => addNewDocumentPage(prev).document);
  }, [history]);

  const handleDuplicatePage = useCallback(
    (pageId: string) => {
      setEditingTextId(null);
      setSelectedElementId(null);
      history.commit((prev) => duplicateDocumentPage(prev, pageId).document);
    },
    [history],
  );

  const handleDeletePage = useCallback(
    (pageId: string) => {
      setEditingTextId(null);
      setSelectedElementId(null);
      history.commit((prev) => deleteDocumentPage(prev, pageId));
    },
    [history],
  );

  const handleAddGamePage = useCallback(
    (gameType: 'balloon-burst' | 'scratch-card') => {
      setEditingTextId(null);
      setSelectedElementId(null);
      setActiveTab(null);
      history.commit((prev) => addGameDocumentPage(prev, gameType).document);
    },
    [history],
  );

  const handleReorderPages = useCallback(
    (fromIndex: number, toIndex: number) => {
      history.commit((prev) => reorderDocumentPages(prev, fromIndex, toIndex));
    },
    [history],
  );

  const handleExport = useCallback(
    async (format: ExportFormat, quality: ExportQuality) => {
      const node = canvasExportRef.current;
      if (!node) return;
      setIsExporting(true);
      setExportResult(null);
      setEditingTextId(null);

      // Save latest changes immediately on export
      const synced = commitActivePageSnapshot(docState);
      saveLocalEditorDesign(synced, userId);

      // Wait one paint so selection border is cleanly hidden by data-export-ignore
      await new Promise((r) => window.requestAnimationFrame(() => r(undefined)));
      const fileNameBase =
        pages.length > 1 ? `${docState.title}-page-${activePageNumber}` : docState.title;
      const result = await exportDesignFromElement({
        node,
        fileNameBase,
        format,
        quality,
      });
      setExportResult(result);
      setIsExporting(false);
    },
    [activePageNumber, docState, pages.length, userId],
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
        } else if (activeTab !== null) {
          setActiveTab(null);
        } else if (isPageSelectorOpen) {
          setIsPageSelectorOpen(false);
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
    isPageSelectorOpen,
    selectedElement?.locked,
    selectedElementId,
  ]);

  const handleSelectTab = useCallback((tab: EditorTab) => {
    setActiveTab((prev) => (prev === tab ? null : tab));
  }, []);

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
          saveLocalEditorDesign(commitActivePageSnapshot(docState), userId);
          onBack();
        }}
        onUndo={history.undo}
        onRedo={history.redo}
      />

      {/* 1. Dynamic Canvas Workspace */}
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 py-1 sm:py-2">
        {activePage?.pageType === 'balloon-burst' ? (
          <BalloonBurstStage
            mode={activeTab === 'edit' ? 'edit' : 'play'}
            templateId={docState.templateId}
            config={activePage.balloonGame ?? createDefaultBalloonGameConfig()}
            onChangeConfig={(nextConfig) =>
              history.commit((prev) =>
                updateActivePageGameConfig(prev, {balloonGame: nextConfig}),
              )
            }
            className="h-full w-full"
          />
        ) : activePage?.pageType === 'scratch-card' ? (
          <ScratchCardStage
            mode={activeTab === 'edit' ? 'edit' : 'play'}
            templateId={docState.templateId}
            config={activePage.scratchGame ?? createDefaultScratchGameConfig()}
            onChangeConfig={(nextConfig) =>
              history.commit((prev) =>
                updateActivePageGameConfig(prev, {scratchGame: nextConfig}),
              )
            }
            className="h-full w-full"
          />
        ) : (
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
        )}
      </main>

      {/* Contextual Editing Drawer (closed by default; opens above page selector on standard pages) */}
      {activeTab === 'edit' &&
      activePage?.pageType !== 'balloon-burst' &&
      activePage?.pageType !== 'scratch-card' ? (
        <EditDrawer
          document={docState}
          selectedElement={selectedElement}
          onClose={() => setActiveTab(null)}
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
          onSelectImage={setSelectedElementId}
          onAddImage={handleAddImage}
          onReplaceImage={handleReplaceImage}
          onUpdateImage={(id, patch) => handleCommitUpdate(id, patch)}
          onDeleteImage={handleDeleteElement}
          isOpen={activeTab === 'photo'}
          onClose={() => setActiveTab(null)}
        />
      ) : null}

      {activeTab === 'video' ? (
        <VideoPanel
          document={docState}
          selectedVideo={selectedElement?.type === 'video' ? selectedElement : null}
          onSelectVideo={setSelectedElementId}
          onAddVideo={handleAddVideo}
          onReplaceVideo={handleReplaceVideo}
          onUpdateVideo={(id, patch) => handleCommitUpdate(id, patch)}
          onDeleteVideo={handleDeleteElement}
          isOpen={activeTab === 'video'}
          onClose={() => setActiveTab(null)}
        />
      ) : null}

      {activeTab === 'audio' ? (
        <AudioPanel
          document={docState}
          activePageNumber={activePageNumber}
          pageCount={pages.length}
          audioScope={audioScope}
          onChangeAudioScope={handleChangeAudioScope}
          onUpdateAudio={handleUpdateAudio}
          onAddAudioAsset={handleAddAudioAsset}
          onClose={() => setActiveTab(null)}
        />
      ) : null}

      {/* 2. Collapsible Multi-page Canvas Thumbnail Selector (collapsed by default, chevron at right corner above bottom nav) */}
      <PageSelector
        pages={pages}
        activePageId={activePageId}
        isExpanded={isPageSelectorOpen}
        onToggleExpanded={() => setIsPageSelectorOpen((prev) => !prev)}
        onSelectPage={handleSelectPage}
        onAddPage={handleAddPage}
        onAddGamePage={handleAddGamePage}
        onDuplicatePage={handleDuplicatePage}
        onDeletePage={handleDeletePage}
        onReorderPages={handleReorderPages}
      />

      {/* 3. Fixed Flush Bottom Navigation */}
      <EditorBottomNavigation
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenDownload={handleOpenDownload}
        isExporting={isExporting}
      />

      {/* Full-Screen Preview Mode */}
      {activeTab === 'preview' ? (
        <PreviewPanel
          document={docState}
          onReturnToEdit={(previewPageId) => {
            if (previewPageId && previewPageId !== activePageId) {
              history.preview((prev) => selectDocumentPage(prev, previewPageId));
            }
            setEditingTextId(null);
            setSelectedElementId(null);
            setActiveTab('edit');
          }}
          onOpenDownload={handleOpenDownload}
        />
      ) : null}

      {/* Publish Your Celebration / Export Modal */}
      {isDownloadOpen ? (
        <DownloadManager
          document={commitActivePageSnapshot(docState)}
          title={docState.title}
          activePageNumber={activePageNumber}
          pageCount={pages.length}
          audio={docState.audio}
          isExporting={isExporting}
          lastResult={exportResult}
          onExport={(format, quality) => void handleExport(format, quality)}
          onSaveBeforePublish={() => {
            saveLocalEditorDesign(commitActivePageSnapshot(docState), userId);
          }}
          onOpenPublished={(slug) => {
            window.location.hash = `c/${encodeURIComponent(slug)}`;
          }}
          onClose={() => setIsDownloadOpen(false)}
        />
      ) : null}
    </div>
  );
};
