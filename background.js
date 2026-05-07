chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "downloadVideo") {
        const timestamp = new Date().getTime();
        const fileName = request.pageTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        
        chrome.downloads.download({
            url: request.url,
            filename: `Tirex_${fileName}_${timestamp}.mp4`,
            saveAs: true
        }, (downloadId) => {
            if (chrome.runtime.lastError) {
                console.error("Erreur de téléchargement:", chrome.runtime.lastError);
            } else {
                console.log("Téléchargement lancé avec l'ID:", downloadId);
            }
        });
    }
});
