import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';

const HOSTED_WS_URL = 'https://collab.syncfusion.com';

/**
 * Create the Yjs document, provider and adapter for a room.
 * onReady(ydoc, provider, adapter) runs once the provider reports it has synced.
 */
export function init(roomName, onReady) {
    const ydoc = new Y.Doc();
    const yXmlFragment = ydoc.getXmlFragment('richtexteditor-ui');
    const provider = new WebsocketProvider(HOSTED_WS_URL, roomName, ydoc);
    const adapter = {
        yRuntime: Y,
        yXmlFragment,
        awareness: provider.awareness
    };

    let syncInterval = null;
    let resolved = false;

    function resolve() {
        if (resolved) return;
        resolved = true;
        if (syncInterval !== null) {
            clearInterval(syncInterval);
            syncInterval = null;
        }
        onReady(ydoc, provider, adapter);
    }

    // Poll provider.synced every 100ms and call onReady once confirmed synced
    syncInterval = setInterval(() => {
        if (provider.synced) {
            resolve();
        }
    }, 100);

    return {
        destroy() {
            if (syncInterval !== null) clearInterval(syncInterval);
            provider.disconnect();
            ydoc.destroy();
        }
    };
}

export function onStatusChange(provider, callback) {
    function handleStatus(event) {
        callback(event.status === 'connected');
    }
    provider.on('status', handleStatus);
    return {
        destroy() {
            provider.off('status', handleStatus);
        }
    };
}

export function getConnectionStatus(provider) {
    return provider.wsconnected || false;
}
