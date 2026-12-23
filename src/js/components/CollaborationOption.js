import { TextBox } from '@syncfusion/ej2-inputs';
import { Button } from '@syncfusion/ej2-buttons';
import { getCollaborationUrl, copyToClipboard } from '../utils/urlHelpers.js';

export function CollaborationOption(container, config) {
    let copied = false;
    let copyTimer = null;
    const collaborationUrl = getCollaborationUrl(config.roomId);

    // Label
    const label = document.createElement('label');
    label.htmlFor = 'collab-url';
    label.className = 'toolbar-label';
    label.textContent = '⚡ Share Collaboration URL';

    // Room URL container
    const urlContainer = document.createElement('div');
    urlContainer.className = 'room-url-container';

    // TextBox host
    const textBoxHost = document.createElement('input');
    textBoxHost.id = 'collab-url';
    textBoxHost.type = 'text';
    urlContainer.appendChild(textBoxHost);

    // Copy button host
    const copyBtnHost = document.createElement('button');
    urlContainer.appendChild(copyBtnHost);

    container.appendChild(label);
    container.appendChild(urlContainer);

    // Initialize TextBox
    const textBox = new TextBox({
        value: collaborationUrl,
        readonly: true,
        cssClass: 'e-small',
        width: '320px'
    });
    textBox.appendTo(textBoxHost);

    // Initialize copy Button
    const copyBtn = new Button({
        cssClass: 'copy-button e-small',
        iconCss: 'e-icons e-copy'
    });
    copyBtn.appendTo(copyBtnHost);
    copyBtn.element.setAttribute('title', 'Copy collaboration link');

    copyBtnHost.addEventListener('click', () => {
        copyToClipboard(collaborationUrl).then(() => {
            if (copied) return;
            copied = true;
            const iconEl = copyBtnHost.querySelector('.e-btn-icon');
            if (iconEl) { iconEl.className = 'e-btn-icon e-icons e-check'; }
            if (copyTimer) clearTimeout(copyTimer);
            copyTimer = setTimeout(() => {
                copied = false;
                const iconElReset = copyBtnHost.querySelector('.e-btn-icon');
                if (iconElReset) { iconElReset.className = 'e-btn-icon e-icons e-copy'; }
            }, 2000);
        }).catch((err) => {
            console.error('Failed to copy link:', err);
        });
    });

    return {};
}
