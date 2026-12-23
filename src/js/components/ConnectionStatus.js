export function ConnectionStatus(container, isConnected) {
    const wrapper = document.createElement('div');
    wrapper.className = 'connection-status';

    const indicator = document.createElement('span');
    indicator.className = 'status-indicator';

    const statusText = document.createElement('span');
    statusText.className = 'status-text';

    wrapper.appendChild(indicator);
    wrapper.appendChild(statusText);
    container.appendChild(wrapper);

    function update(connected) {
        if (connected) {
            indicator.classList.remove('disconnected');
            indicator.classList.add('connected');
            statusText.textContent = 'Connected';
        } else {
            indicator.classList.remove('connected');
            indicator.classList.add('disconnected');
            statusText.textContent = 'Connecting...';
        }
    }

    update(isConnected);

    return { update };
}
