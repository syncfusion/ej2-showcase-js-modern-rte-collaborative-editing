import '@syncfusion/ej2-tailwind3-theme/styles/sidebar/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/list-view/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/avatar/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/timeline/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/badge/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/richtexteditor-ui/index.css';
import '../css/colors.css';
import '../css/typography.css';
import '../css/spacing.css';
import '../css/theme.css';
import '../css/globals.css';
import '../css/app.css';
import '../css/header.css';
import '../css/hero.css';
import '../css/editor-workspace.css';
import '../css/editor-container.css';
import '../css/collaboration-option.css';
import '../css/connection-status.css';

import { registerLicense } from '@syncfusion/ej2-base';

import { getOrCreateRoomId } from './utils/roomIdGenerator.js';
import { getCurrentUser } from './services/userService.js';
import { DEFAULT_EDITOR_HTML } from './utils/mockData.js';
import * as Collaboration from './services/collaborationService.js';

import { Header } from './components/Header.js';
import { Hero } from './components/Hero.js';
import { LoadingSpinner } from './components/LoadingSpinner.js';
import { EditorWorkspace } from './components/EditorWorkspace.js';

// Register Syncfusion license
registerLicense('YOUR_LICENSE_KEY');

document.addEventListener('DOMContentLoaded', () => {
    const headerArea = document.getElementById('header-area');
    const heroArea = document.getElementById('hero-area');
    const loadingArea = document.getElementById('loading-area');
    const workspaceArea = document.getElementById('workspace-area');

    if (!headerArea || !heroArea || !loadingArea || !workspaceArea) {
        console.error('Required DOM elements not found');
        return;
    }

    document.getElementById('app').classList.add('app');

    // Render static sections
    Header(headerArea);
    Hero(heroArea);

    // Show loading spinner
    loadingArea.style.display = '';
    const spinner = LoadingSpinner(loadingArea, 'Initializing collaboration...');

    // Get or create room ID
    const roomId = getOrCreateRoomId();

    // Get current user
    const currentUser = getCurrentUser();

    // Initialize Collaboration
    Collaboration.init(roomId, (_ydoc, provider, adapter) => {
        // Hide loading, show workspace
        spinner.destroy();
        loadingArea.style.display = 'none';
        workspaceArea.style.display = '';

        // Presence, cursors, comments, tracked changes and versions are all driven by the
        // editor's collaboration extensions through the shared awareness and Y.Doc.
        const workspaceComponent = EditorWorkspace(workspaceArea, {
            roomId,
            isConnected: Collaboration.getConnectionStatus(provider),
            currentUser,
            adapter,
            // Seed only a brand-new empty room; existing rooms load from peers.
            seedHtml: adapter.yXmlFragment.length === 0 ? DEFAULT_EDITOR_HTML : undefined
        });

        Collaboration.onStatusChange(provider, (isConnected) => {
            workspaceComponent.update({ isConnected });
        });

        // Handle room ID changes via hashchange
        window.addEventListener('hashchange', () => {
            const newRoomId = getOrCreateRoomId();
            if (newRoomId && newRoomId !== roomId) {
                window.location.reload();
            }
        });
    });
});
