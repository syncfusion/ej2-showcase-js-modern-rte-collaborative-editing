import { Toolbar } from '@syncfusion/ej2-navigations';
import { DropDownButton } from '@syncfusion/ej2-splitbuttons';
import {
    RichTextEditorUI, trackChangesExtension, collaborationExtension,
    versionHistoryExtension,
    standardExtension, commentsExtension, RemoteVersionHistoryStorage,
    OfflineQueueVersionHistoryStorage
} from '@syncfusion/ej2-richtexteditor-ui';
import { ConnectionStatus } from './ConnectionStatus.js';
import { CollaborationOption } from './CollaborationOption.js';

function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function EditorContainer(container, config) {
    let currentConfig = { ...config };
    let editor;
    let connectionStatusComponent = null;

    // Build structure
    const editorContainer = document.createElement('div');
    editorContainer.className = 'editor-container';

    const toolbarArea = document.createElement('div');
    toolbarArea.className = 'toolbar-area';

    const toolbarHost = document.createElement('div');
    toolbarHost.id = 'editor-toolbar';
    toolbarArea.appendChild(toolbarHost);

    const editorArea = document.createElement('div');
    editorArea.className = 'editor-area';

    const modernRteHost = document.createElement('div');
    modernRteHost.id = 'modern-rte';
    editorArea.appendChild(modernRteHost);

    editorContainer.appendChild(toolbarArea);
    editorContainer.appendChild(editorArea);
    container.appendChild(editorContainer);

    // Left toolbar wrapper
    const leftWrapper = document.createElement('div');
    leftWrapper.className = 'collaboration-toolbar-wrapper';

    const sectionLeft = document.createElement('div');
    sectionLeft.className = 'toolbar-section-left';

    const sectionRight = document.createElement('div');
    sectionRight.className = 'toolbar-section-right';

    leftWrapper.appendChild(sectionLeft);
    leftWrapper.appendChild(sectionRight);

    // Right toolbar wrapper
    const rightWrapper = document.createElement('div');
    rightWrapper.className = 'toolbar-right';

    const exportBtnHost = document.createElement('button');

    rightWrapper.appendChild(exportBtnHost);

    // Toolbar
    const toolbar = new Toolbar({
        cssClass: 'editor-toolbar',
        items: [
            { type: 'Input', template: leftWrapper, align: 'Left' },
            { type: 'Input', template: rightWrapper, align: 'Right' }
        ]
    });
    toolbar.appendTo(toolbarHost);

    // CollaborationOption
    CollaborationOption(sectionLeft, { roomId: currentConfig.roomId });

    // ConnectionStatus
    connectionStatusComponent = ConnectionStatus(sectionRight, currentConfig.isConnected);

    // Export DropDownButton
    const exportDdb = new DropDownButton({
        items: [
            { text: 'Export as JSON', id: 'export-json', iconCss: 'e-icons e-download' },
            { text: 'Export as HTML', id: 'export-html', iconCss: 'e-icons e-download' },
            { text: 'Export as Markdown', id: 'export-markdown', iconCss: 'e-icons e-download' }
        ],
        cssClass: 'export-button e-small',
        iconCss: 'e-icons e-download',
        content: 'Export',
        select: (args) => { handleExport(args); }
    });
    exportDdb.appendTo(exportBtnHost);

    function handleExport(args) {
        if (!editor) return;
        const selected = (args.item.text || '').toLowerCase();
        const format = selected.indexOf('json') !== -1 ? 'json' :
            (selected.indexOf('markdown') !== -1 ? 'markdown' : 'html');
        try {
            if (format === 'json') {
                const data = editor.getDocument();
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                downloadFile(blob, `editor-${Date.now()}.json`);
            } else if (format === 'html') {
                const htmlData = editor.getHtml();
                const htmlBlob = new Blob([htmlData], { type: 'text/html' });
                downloadFile(htmlBlob, `editor-${Date.now()}.html`);
            } else if (format === 'markdown') {
                // RichTextEditorUI serializes Markdown through `valueFormat` + `save()`
                // (the underlying Headless editor owns getMarkdown()).
                editor.valueFormat = 'markdown';
                editor.save();
                const markdownContent = String(editor.value ?? '');
                const mdBlob = new Blob([markdownContent || ''], { type: 'text/markdown;charset=utf-8' });
                downloadFile(mdBlob, `editor-${Date.now()}.md`);
            }
        } catch (error) {
            console.error('Export failed:', error);
        }
    }

    // The Rich Text Editor UI collaboration extension reads these settings and
    // configures the underlying Headless Editor collaboration extension.
    const adapter = currentConfig.adapter;
    const currentUser = currentConfig.currentUser;
    const baseUrl = 'https://blazor.syncfusion.com/services/release';

    editor = new RichTextEditorUI({
        height: '500px',
        extensions: [
            standardExtension,
            trackChangesExtension,
            commentsExtension,
            versionHistoryExtension,
            collaborationExtension,
        ],
        collaborationSettings: {
            yjs: adapter.yRuntime,
            fragment: adapter.yXmlFragment,
            awareness: adapter.awareness,
            cursor: {
                user: {
                    id: currentUser.id,
                    user: currentUser.user,
                    avatarBgColor: currentUser.avatarBgColor,
                    name: currentUser.user,
                    color: currentUser.avatarBgColor
                }
            },
            comments: true
        },
        commentSettings: {
            documentId: currentConfig.roomId,
            user: {
                id: currentUser.id,
                name: currentUser.user,
                color: currentUser.avatarBgColor
            }
        },
        trackChangesSettings: {
            user: {
                id: currentUser.id,
                name: currentUser.user,
                color: currentUser.avatarBgColor
            }
        },
        versionHistorySettings: {
            storage: new OfflineQueueVersionHistoryStorage({
                remote: new RemoteVersionHistoryStorage({ baseUrl: baseUrl + '/api/RichTextEditor/VersionHistory' })
            }),
            documentId: currentConfig.roomId,
            user: {
                id: currentUser.id,
                name: currentUser.user
            },
            // In collaboration one elected client writes the automatic versions.
            autoSnapshot: { enable: true, debounceMs: 3000 },
            retention: { enable: true, maxCount: 50 },
            backupBeforeRestore: true
        },
        // Seed content for a brand-new empty room; the collaboration extension
        // treats the Y.XmlFragment as the source of truth, so an existing room
        // simply ignores this (remote peers already populate the fragment).
        ...(currentConfig.seedHtml ? { value: currentConfig.seedHtml, valueFormat: 'html' } : {}),
        toolbarSettings: {
            items: ['Undo', 'Redo', '|', 'Bold', 'Italic', 'Underline', 'Strikethrough', 'InlineCode', '|',
                'Link', 'Image', 'Table', 'CodeBlock', 'HorizontalLine', 'Quote', '|', 'Formats', 'Alignment', 'Callout', '|',
                'BulletFormatList', 'NumberFormatList', 'Checklist', '|', 'Outdent', 'Indent', '|',
                'FontColor', 'BackgroundColor', 'FontName', 'FontSize', '|', 'LowerCase', 'UpperCase', '|',
                'Superscript', 'Subscript', '|', 'ClearFormat', '|', 'AddComment', 'ViewComments', 'TrackChanges', 'VersionHistory']
        },
        quickToolbarSettings: {
            text: ['Bold', 'Italic', 'Underline', 'Strikethrough', 'BackgroundColor', 'FontColor', '|',
                'Formats', '|', 'Link', 'Table', 'Image', 'ClearFormat']
        },
        placeholder: 'Type something...',
        created: () => {
            if (currentConfig.onCreated) {
                currentConfig.onCreated(editor);
            }
        }
    });
    editor.appendTo(modernRteHost);

    function update(newConfig) {
        currentConfig = { ...currentConfig, ...newConfig };

        if (connectionStatusComponent && newConfig.isConnected !== undefined) {
            connectionStatusComponent.update(newConfig.isConnected);
        }
    }
    return { editor, update };
}
