document.addEventListener('DOMContentLoaded', () => {
    
    const powerSwitch = document.getElementById('power-switch');
    const statusText = document.getElementById('status-text');
    const aboutTrigger = document.getElementById('about-trigger');
    const aboutModal = document.getElementById('about-modal');
    const closeModal = document.getElementById('close-modal');
    const langSelect = document.getElementById('lang-select');
    const instructionText = document.querySelector('.instruction');
    const officialLink = document.querySelector('.official-link');
    const appDesc = document.getElementById('app-desc');

    const translations = {
        fr: {
            statusReady: "SYSTÈME PRÊT", statusOff: "SYSTÈME HORS LIGNE",
            instruction: "Survolez une vidéo pour activer le module de téléchargement.",
            official: "PAGE OFFICIELLE", about: "À PROPOS",
            appDesc: "Moteur de détection vidéo ultra-léger conçu pour simplifier la récupération de médias HTML5. Gratuit, privé et sans publicité."
        },
        en: {
            statusReady: "SYSTEM READY", statusOff: "SYSTEM OFFLINE",
            instruction: "Hover over a video to activate the download module.",
            official: "OFFICIAL PAGE", about: "ABOUT",
            appDesc: "Ultra-lightweight video detection engine designed to simplify HTML5 media retrieval. Free, private and ad-free."
        },
        es: {
            statusReady: "SISTEMA LISTO", statusOff: "SISTEMA FUERA DE LÍNEA",
            instruction: "Pasa el ratón sobre un vídeo pour activar el módulo.",
            official: "PÁGINA OFICIAL", about: "ACERCA DE",
            appDesc: "Motor de detección de video ultraligero diseñado para simplificar la recuperación de medios HTML5. Gratis, privado y sin publicidad."
        },
        de: {
            statusReady: "SYSTEM BEREIT", statusOff: "SYSTEM OFFLINE",
            instruction: "Bewegen Sie die Maus über ein Video, um es zu aktivieren.",
            official: "OFFIZIELLE SEITE", about: "ÜBER",
            appDesc: "Leichte Videoerkennungs-Engine zur Vereinfachung des HTML5-Medienabrufs. Kostenlos, privat und werbefrei."
        },
        it: {
            statusReady: "SISTEMA PRONTO", statusOff: "SISTEMA OFFLINE",
            instruction: "Passa il mouse su un video per attivare il modulo.",
            official: "PAGINA UFFICIALE", about: "INFORMAZIONI",
            appDesc: "Motore di rilevamento video ultraleggero progettato per semplificare il recupero dei media HTML5. Gratuito, privato e senza pubblicità."
        },
        pt: {
            statusReady: "SISTEMA PRONTO", statusOff: "SISTEMA OFFLINE",
            instruction: "Passe o mouse sobre um vídeo para ativar o módulo.",
            official: "PÁGINA OFICIAL", about: "SOBRE",
            appDesc: "Motor de detecção de vídeo ultra-leve projetado para simplificar a recuperação de mídia HTML5. Gratuito, privado e sem anúncios."
        },
        ru: {
            statusReady: "СИСТЕМА ГОТОВА", statusOff: "СИСТЕМА ВЫКЛЮЧЕНА",
            instruction: "Наведите мышь на видео для активации модуля.",
            official: "ОФИЦИАЛЬНАЯ СТРАНИЦА", about: "О НАС",
            appDesc: "Сверхлегкий движок обнаружения видео, предназначенный для упрощения поиска медиафайлов HTML5. Бесплатно, конфиденциально и без рекламы."
        },
        zh: {
            statusReady: "系统就绪", statusOff: "系统离线",
            instruction: "将鼠标悬停在视频上以激活下载模块。",
            official: "官方页面", about: "关于",
            appDesc: "超轻量级视频检测引擎，旨在简化 HTML5 媒体检索。免费、私密且无广告。"
        },
        ja: {
            statusReady: "システム準備完了", statusOff: "システムオフライン",
            instruction: "ビデオの上にマウスを置くと、ダウンロードが有効になります。",
            official: "公式サイト", about: "詳細",
            appDesc: "HTML5メディアの取得を簡素化するために設計された超軽量ビデオ検出エンジン。無料でプライベート、広告なし。"
        }
    };

    function updateLanguage(lang) {
        const t = translations[lang] || translations.en;
        statusText.innerText = powerSwitch.checked ? t.statusReady : t.statusOff;
        instructionText.innerText = t.instruction;
        officialLink.innerText = t.official;
        aboutTrigger.innerText = t.about;
        appDesc.innerText = t.appDesc;
    }

    chrome.storage.local.get(['isEnabled', 'lang'], (result) => {
        const isEnabled = result.isEnabled !== false;
        const lang = result.lang || 'fr';
        powerSwitch.checked = isEnabled;
        langSelect.value = lang;
        updateLanguage(lang);
        updateStatusColor(isEnabled);
    });

    langSelect.addEventListener('change', () => {
        const lang = langSelect.value;
        chrome.storage.local.set({ lang: lang });
        updateLanguage(lang);
    });

    powerSwitch.addEventListener('change', () => {
        const isEnabled = powerSwitch.checked;
        chrome.storage.local.set({ isEnabled: isEnabled });
        updateStatusColor(isEnabled);
        updateLanguage(langSelect.value);
        
        chrome.tabs.query({}, (tabs) => {
            tabs.forEach(tab => {
                chrome.tabs.sendMessage(tab.id, { action: "toggleState", isEnabled: isEnabled }).catch(() => {});
            });
        });
    });

    function updateStatusColor(isEnabled) {
        statusText.style.color = isEnabled ? "#ffffff" : "#666666";
    }

    aboutTrigger.addEventListener('click', () => {
        aboutModal.style.display = 'block';
    });

    closeModal.addEventListener('click', () => {
        aboutModal.style.display = 'none';
    });

    aboutModal.addEventListener('click', (e) => {
        if (e.target === aboutModal) aboutModal.style.display = 'none';
    });
});
