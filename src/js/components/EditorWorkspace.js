import { EditorContainer } from './EditorContainer.js';

export function EditorWorkspace(container, config) {
    const section = document.createElement('section');
    section.className = 'editor-workspace';

    const editorContainerArea = document.createElement('div');
    editorContainerArea.id = 'editor-container-area';

    section.appendChild(editorContainerArea);
    container.appendChild(section);

    // Comments, Track Changes and Version History open their panels in the editor's own sidebar.
    const editorContainerComponent = EditorContainer(editorContainerArea, {
        roomId: config.roomId,
        isConnected: config.isConnected,
        currentUser: config.currentUser,
        adapter: config.adapter,
        seedHtml: config.seedHtml
    });

    return { update: editorContainerComponent.update };
}
