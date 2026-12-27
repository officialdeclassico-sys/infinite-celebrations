import React, {useMemo} from 'react';
import {useAuth} from '../context/AuthContext';
import {loadLocalEditorDesign} from '../lib/editorRepository';
import {ensureDocumentPages, selectDocumentPage} from '../utils/editorPages';
import {
  VALENTINE_TEMPLATE_ID,
  createDesignDocumentFromTemplate,
  createValentineDesignDocument,
} from '../utils/editorPresets';
import type {DesignDocument} from '../utils/editorTypes';
import {
  DEMO_TEMPLATES_CATALOG,
  type TemplateBackendAdapter,
} from '../utils/templates';
import {TemplateEditor} from './editor/TemplateEditor';

interface TemplatePersonalizationPageProps {
  templateId: string | null;
  onBack: () => void;
  onPublishedToMoments: () => void;
  backendAdapter?: TemplateBackendAdapter;
}

export const TemplatePersonalizationPage: React.FC<TemplatePersonalizationPageProps> = ({
  templateId,
  onBack,
  onPublishedToMoments,
}) => {
  const {user} = useAuth();
  const userId = user?.uid ?? null;

  const initialDocument = useMemo(() => {
    const resetToFirstPage = (doc: DesignDocument): DesignDocument => {
      const ensured = ensureDocumentPages(doc);
      const firstPage = ensured.pages?.[0];
      return firstPage ? selectDocumentPage(ensured, firstPage.id) : ensured;
    };

    const resolvedId = templateId ?? VALENTINE_TEMPLATE_ID;
    const saved = loadLocalEditorDesign(resolvedId, userId);
    if (
      saved &&
      ((Array.isArray(saved.pages) && saved.pages.length > 0) ||
        Array.isArray(saved.elements))
    ) {
      return resetToFirstPage(saved);
    }

    if (
      resolvedId === VALENTINE_TEMPLATE_ID ||
      resolvedId.toLowerCase().includes('valentine')
    ) {
      return resetToFirstPage(createValentineDesignDocument(userId));
    }

    const foundTemplate = DEMO_TEMPLATES_CATALOG.find(
      (tpl) => tpl.id === resolvedId,
    );
    if (foundTemplate) {
      return resetToFirstPage(createDesignDocumentFromTemplate(foundTemplate, userId));
    }

    // Default to the Valentine's Day Template preset matching the approved design
    return resetToFirstPage(createValentineDesignDocument(userId));
  }, [templateId, userId]);

  return (
    <TemplateEditor
      initialDocument={initialDocument}
      onBack={onBack}
      onSavedMoment={onPublishedToMoments}
    />
  );
};
