import { createSpinner, showSpinner, hideSpinner } from '@syncfusion/ej2-popups';

export function LoadingSpinner(container, message) {
    const loadingContainer = document.createElement('div');
    loadingContainer.className = 'loading-container';

    const spinnerHost = document.createElement('div');
    spinnerHost.className = 'spinner-host';

    const loadingText = document.createElement('p');
    loadingText.className = 'loading-text';
    loadingText.textContent = message;

    loadingContainer.appendChild(spinnerHost);
    loadingContainer.appendChild(loadingText);
    container.appendChild(loadingContainer);

    createSpinner({ target: spinnerHost });
    showSpinner(spinnerHost);

    return {
        destroy() {
            hideSpinner(spinnerHost);
            if (loadingContainer.parentElement) {
                loadingContainer.parentElement.removeChild(loadingContainer);
            }
        }
    };
}
