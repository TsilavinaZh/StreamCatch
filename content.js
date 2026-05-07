let isEnabled = true;
let downloadBtn = null;
let activeVideo = null;

chrome.storage.local.get(['isEnabled'], (result) => {
    isEnabled = result.isEnabled !== false;
});

chrome.runtime.onMessage.addListener((request) => {
    if (request.action === "toggleState") {
        isEnabled = request.isEnabled;
        if (!isEnabled) removeButton();
    }
});

function createUI() {
    if (downloadBtn) return;

    downloadBtn = document.createElement('div');
    downloadBtn.id = 'tirex-ui-root';
    const shadow = downloadBtn.attachShadow({mode: 'open'});

    const styles = `
        .btn-wrapper {
            position: fixed;
            z-index: 2147483647;
            opacity: 0;
            transition: opacity 0.2s ease;
            pointer-events: none;
        }
        .download-btn {
            background: #ffffff;
            color: #000000;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-family: 'Segoe UI', Arial, sans-serif;
            font-weight: 800;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
            display: flex;
            align-items: center;
            gap: 8px;
            border: 2px solid #000000;
            pointer-events: auto;
            box-shadow: 4px 4px 0px #000000;
        }
        .download-btn:hover {
            background: #000000;
            color: #ffffff;
            transform: translate(-1px, -1px);
            box-shadow: 6px 6px 0px #333333;
        }
        .download-btn:active {
            transform: translate(2px, 2px);
            box-shadow: 0px 0px 0px #000000;
        }
        .visible { opacity: 1; pointer-events: auto; }
    `;

    shadow.innerHTML = `
        <style>${styles}</style>
        <div class="btn-wrapper" id="wrapper">
            <div class="download-btn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                <span>STREAMCATCH</span>
            </div>
        </div>
    `;

    const btn = shadow.querySelector('.download-btn');
    btn.onclick = (e) => {
        e.stopPropagation();
        if (activeVideo) {
            const videoUrl = activeVideo.currentSrc || activeVideo.src;
            if (videoUrl) {
                chrome.runtime.sendMessage({
                    action: "downloadVideo",
                    url: videoUrl,
                    pageTitle: document.title
                });
            }
        }
    };

    document.body.appendChild(downloadBtn);
}

function showUI(video) {
    if (!isEnabled) return;
    activeVideo = video;
    createUI();
    
    const rect = video.getBoundingClientRect();
    const wrapper = downloadBtn.shadowRoot.getElementById('wrapper');
    
    wrapper.style.top = `${rect.top + 20}px`;
    wrapper.style.left = `${rect.left + 20}px`;
    wrapper.classList.add('visible');
}

function removeButton() {
    if (downloadBtn) {
        const wrapper = downloadBtn.shadowRoot.getElementById('wrapper');
        if (wrapper) wrapper.classList.remove('visible');
    }
}

document.addEventListener('mouseover', (e) => {
    if (!isEnabled) return;
    
    let target = e.target;
    let video = null;
    
    if (target.tagName === 'VIDEO') video = target;
    else video = target.querySelector('video') || (target.closest('[class*="player"]') ? target.closest('[class*="player"]').querySelector('video') : null);

    if (video) showUI(video);
}, true);

document.addEventListener('mousemove', (e) => {
    if (!downloadBtn || !activeVideo) return;
    
    const rect = activeVideo.getBoundingClientRect();
    const padding = 40; 
    
    const isInside = (
        e.clientX >= rect.left - padding &&
        e.clientX <= rect.right + padding &&
        e.clientY >= rect.top - padding &&
        e.clientY <= rect.bottom + padding
    );

    const wrapper = downloadBtn.shadowRoot.getElementById('wrapper');
    const isOverUI = e.composedPath().includes(wrapper);

    if (!isInside && !isOverUI) removeButton();
});
