import React from 'react';
import {Download, Eye, Image as ImageIcon, Music, Pencil, Video} from 'lucide-react';
import type {EditorTab} from '../../utils/editorTypes';

interface EditorBottomNavigationProps {
  activeTab: EditorTab | null;
  onSelectTab: (tab: EditorTab) => void;
  onOpenDownload: () => void;
  isExporting?: boolean;
}

export const EditorBottomNavigation: React.FC<EditorBottomNavigationProps> = ({
  activeTab,
  onSelectTab,
  onOpenDownload,
  isExporting = false,
}) => {
  const navItems: Array<{
    id: Extract<EditorTab, 'edit' | 'photo' | 'video' | 'audio'>;
    label: string;
    icon: React.ReactNode;
  }> = [
    {id: 'edit', label: 'Edit', icon: <Pencil className="h-[18px] w-[18px]" strokeWidth={2.15} aria-hidden="true" />},
    {id: 'photo', label: 'Photo', icon: <ImageIcon className="h-[18px] w-[18px]" strokeWidth={2.15} aria-hidden="true" />},
    {id: 'video', label: 'Video', icon: <Video className="h-[18px] w-[18px]" strokeWidth={2.15} aria-hidden="true" />},
    {id: 'audio', label: 'Audio', icon: <Music className="h-[18px] w-[18px]" strokeWidth={2.15} aria-hidden="true" />},
  ];

  return (
    <nav
      aria-label="Template editor tools"
      className="editor-bottom-bar shrink-0 w-full pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex h-[56px] w-full max-w-3xl items-center px-1.5 sm:px-3">
        {/* Edit, Photo, Video, Audio */}
        <div className="flex flex-[4] items-stretch justify-around h-full">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition-colors ${
                  isActive ? 'text-[#0B66EC]' : 'text-[#0F5EE0] hover:text-[#084BB8]'
                }`}
              >
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-2 right-2 top-0 h-[3px] rounded-b-full bg-[#0B7AF4]"
                  />
                ) : null}
                {item.icon}
                <span className="leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Vertical divider */}
        <span
          aria-hidden="true"
          className="mx-1 h-8 w-px shrink-0 bg-[#BFD5EE]"
        />

        {/* Preview */}
        <button
          type="button"
          onClick={() => onSelectTab('preview')}
          aria-current={activeTab === 'preview' ? 'page' : undefined}
          className={`relative flex h-full w-[58px] shrink-0 flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition-colors sm:w-[68px] ${
            activeTab === 'preview' ? 'text-[#0B66EC]' : 'text-[#0F5EE0] hover:text-[#084BB8]'
          }`}
        >
          {activeTab === 'preview' ? (
            <span
              aria-hidden="true"
              className="absolute left-2 right-2 top-0 h-[3px] rounded-b-full bg-[#0B7AF4]"
            />
          ) : null}
          <Eye className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
          <span className="leading-none">Preview</span>
        </button>

        {/* Compact rectangular solid blue Download button */}
        <button
          type="button"
          onClick={onOpenDownload}
          disabled={isExporting}
          className="ml-1 flex h-[34px] shrink-0 items-center justify-center gap-1 rounded-[7px] bg-[#0B7AF4] px-2.5 text-[11px] font-bold text-white shadow-sm transition-colors hover:bg-[#0867D4] active:scale-[0.97] disabled:opacity-65 sm:px-3.5 sm:text-[12px]"
        >
          <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.35} aria-hidden="true" />
          <span>{isExporting ? 'Saving' : 'Download'}</span>
        </button>
      </div>
    </nav>
  );
};
