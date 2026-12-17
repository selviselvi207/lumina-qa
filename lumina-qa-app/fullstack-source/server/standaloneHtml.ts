export function buildStandaloneHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Lumina Q&amp;A — Live Answers, URL Inspector, Direct Images &amp; Document Q&amp;A</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=IBM+Plex+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --ink: #24333a;
      --muted: #667770;
      --paper: #f5f8f6;
      --panel: #e7efe9;
      --card: rgba(255, 255, 255, 0.92);
      --sage: #587d70;
      --sage-soft: #86a99c;
      --sage-deep: #3d5d52;
      --lavender: #7e7da8;
      --line: #cddad3;
      --danger: #a83e3e;
    }

    * { box-sizing: border-box; }

    html, body {
      margin: 0;
      min-height: 100vh;
      color: var(--ink);
      font-family: "Manrope", system-ui, -apple-system, sans-serif;
      background-color: var(--paper);
      background-image:
        radial-gradient(circle at 10% 8%, rgba(170, 168, 200, 0.22), transparent 26rem),
        radial-gradient(circle at 90% 14%, rgba(134, 169, 156, 0.18), transparent 24rem),
        linear-gradient(135deg, #f7faf8 0%, #eef4f0 56%, #f4f2f7 100%);
      background-attachment: fixed;
      -webkit-font-smoothing: antialiased;
    }

    .tabular { font-variant-numeric: tabular-nums; }
    .mono { font-family: "IBM Plex Mono", ui-monospace, monospace; }

    .layout {
      display: grid;
      grid-template-columns: 276px minmax(0, 1fr);
      min-height: 100vh;
    }

    .sidebar {
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
      padding: 24px 16px 28px;
      border-right: 1px solid var(--line);
      background: rgba(231, 239, 233, 0.94);
      backdrop-filter: blur(12px);
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .brand {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 0 4px;
    }

    .brand-left {
      display: flex;
      align-items: center;
      gap: 11px;
      min-width: 0;
    }

    .brand-mark {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      display: grid;
      place-items: center;
      color: #fff;
      font-family: "DM Serif Display", Georgia, serif;
      font-size: 21px;
      background: linear-gradient(135deg, var(--sage), var(--lavender));
      flex-shrink: 0;
    }

    .brand-name {
      font-family: "DM Serif Display", Georgia, serif;
      font-size: 21px;
      line-height: 1;
      white-space: nowrap;
    }

    .mobile-close {
      display: none;
      width: 36px;
      height: 36px;
      border-radius: 9px;
      border: 1px solid var(--line);
      background: rgba(255,255,255,0.8);
      color: var(--ink);
      cursor: pointer;
      font-size: 18px;
    }

    .new-chat-btn {
      width: 100%;
      padding: 10px 14px;
      border-radius: 12px;
      border: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.88);
      color: var(--ink);
      font: 600 13.5px "Manrope", sans-serif;
      cursor: pointer;
      transition: border-color 0.18s ease, background 0.18s ease;
    }

    .new-chat-btn:hover { border-color: var(--sage); background: #fff; }

    .section-label {
      margin: 0 0 8px 4px;
      font-size: 12px;
      font-weight: 600;
      color: var(--sage-deep);
    }

    .mode-list {
      display: grid;
      gap: 5px;
    }

    .mode-btn {
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--ink);
      cursor: pointer;
      transition: background 0.16s ease, border-color 0.16s ease;
    }

    .mode-btn:hover { background: rgba(255,255,255,0.58); }

    .mode-btn.active {
      background: #fff;
      border-color: var(--line);
      box-shadow: 0 2px 10px rgba(55, 83, 72, 0.06);
    }

    .mode-title {
      display: block;
      font-size: 13.5px;
      font-weight: 600;
      line-height: 1.2;
    }

    .mode-desc {
      display: block;
      margin-top: 2px;
      font-size: 11.5px;
      color: var(--muted);
    }

    .upload-zone {
      display: block;
      padding: 16px 12px;
      text-align: center;
      border: 1px dashed var(--sage-soft);
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.78);
      cursor: pointer;
      transition: border-color 0.18s ease, background 0.18s ease;
    }

    .upload-zone:hover, .upload-zone.drag {
      border-color: var(--sage);
      background: #fff;
    }

    .upload-zone input { display: none; }
    .upload-zone strong { display: block; font-size: 13px; color: var(--ink); }
    .upload-zone span { display: block; margin-top: 3px; font-size: 11.5px; color: var(--muted); }

    .upload-notice {
      margin-top: 8px;
      padding: 8px 10px;
      border-radius: 9px;
      border: 1px solid var(--line);
      background: rgba(255,255,255,0.85);
      font-size: 12px;
      color: var(--sage-deep);
    }

    .upload-notice.error {
      border-color: #dcaaaa;
      background: #fff3f3;
      color: #823636;
    }

    .file-list, .history-list {
      display: grid;
      gap: 6px;
      margin-top: 8px;
    }

    .file-chip, .history-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 10px;
      border-radius: 9px;
      border: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.78);
      font-size: 12px;
    }

    .history-item {
      border-color: transparent;
      background: transparent;
    }

    .history-item.active {
      border-color: var(--line);
      background: #fff;
      font-weight: 600;
    }

    .history-item:hover { background: rgba(255,255,255,0.62); }

    .truncate {
      min-width: 0;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .icon-btn {
      border: 0;
      background: transparent;
      color: var(--muted);
      cursor: pointer;
      padding: 2px 6px;
      border-radius: 6px;
      font: 600 13px "Manrope", sans-serif;
    }

    .icon-btn:hover { color: var(--danger); background: rgba(168, 62, 62, 0.08); }

    .main-col {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 100vh;
    }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 13px 28px;
      border-bottom: 1px solid var(--line);
      background: rgba(245, 248, 246, 0.92);
      backdrop-filter: blur(10px);
    }

    .topbar-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      white-space: nowrap;
    }

    .menu-toggle {
      display: none;
      width: 38px;
      height: 38px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: #fff;
      color: var(--ink);
      cursor: pointer;
      font-size: 18px;
    }

    .crumb-brand {
      font-family: "DM Serif Display", Georgia, serif;
      font-size: 19px;
      color: var(--ink);
    }

    .crumb-sep { color: var(--muted); }
    .crumb-mode { font-size: 13.5px; font-weight: 500; color: var(--muted); }

    .topbar-action {
      padding: 8px 14px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: #fff;
      color: var(--ink);
      font: 600 12.5px "Manrope", sans-serif;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .topbar-action:hover { border-color: var(--sage); color: var(--sage-deep); }

    .workspace {
      width: min(900px, 100%);
      margin: 0 auto;
      padding: 26px 28px 32px;
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    h1 {
      margin: 0;
      font-family: "DM Serif Display", Georgia, serif;
      font-size: clamp(30px, 4.4vw, 42px);
      line-height: 1.08;
      color: var(--ink);
      text-wrap: balance;
    }

    .subtitle {
      margin: 8px 0 0;
      max-width: 660px;
      font-size: 14.5px;
      line-height: 1.6;
      color: var(--muted);
    }

    .summary-strip {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      margin: 20px 0 22px;
      padding: 12px 8px;
      border-radius: 12px;
      border: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.78);
      text-align: center;
      font-size: 13px;
    }

    .summary-strip > div + div { border-left: 1px solid var(--line); }
    .summary-strip strong { color: var(--sage-deep); }
    .summary-strip span { color: var(--muted); }

    .stream {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .empty-card {
      padding: 28px 26px;
      border-radius: 16px;
      border: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.8);
    }

    .empty-card h2 {
      margin: 0 0 6px;
      font-family: "DM Serif Display", Georgia, serif;
      font-size: 22px;
    }

    .empty-card p {
      margin: 0 0 18px;
      font-size: 14px;
      color: var(--muted);
    }

    .starters {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .starter-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 13px 15px;
      border-radius: 12px;
      border: 1px solid var(--line);
      background: #f7faf8;
      color: var(--ink);
      text-align: left;
      font: 500 13.5px "Manrope", sans-serif;
      cursor: pointer;
      transition: border-color 0.16s ease, background 0.16s ease;
    }

    .starter-btn:hover { border-color: var(--sage); background: #fff; }
    .starter-arrow { color: var(--sage); font-weight: 700; flex-shrink: 0; }

    .msg-row-user { display: flex; justify-content: flex-end; }

    .msg-user {
      max-width: 78%;
      padding: 12px 16px;
      border-radius: 16px;
      border: 1px solid var(--line);
      background: #e4eee8;
      font-size: 14.5px;
      line-height: 1.55;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .msg-time {
      margin-top: 6px;
      font-size: 11px;
      color: var(--muted);
      text-align: right;
    }

    .msg-assistant {
      padding: 16px 20px;
      border-radius: 16px;
      border: 1px solid var(--line);
      background: var(--card);
    }

    .msg-assistant.error {
      border-color: #dcaaaa;
      background: #fff5f5;
    }

    .msg-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 10px;
      margin-bottom: 12px;
      border-bottom: 1px solid rgba(205, 218, 211, 0.7);
      font-size: 12px;
      color: var(--muted);
    }

    .msg-meta-left {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 7px;
    }

    .msg-meta-brand { font-weight: 600; color: var(--sage-deep); }

    .copy-btn {
      border: 0;
      background: transparent;
      color: var(--muted);
      font: 600 12px "Manrope", sans-serif;
      cursor: pointer;
      white-space: nowrap;
    }

    .copy-btn:hover { color: var(--sage-deep); }

    .answer-body {
      font-size: 14.5px;
      line-height: 1.68;
      color: var(--ink);
    }

    .answer-body h3 {
      margin: 14px 0 6px;
      font-family: "DM Serif Display", Georgia, serif;
      font-size: 19px;
      color: var(--sage-deep);
    }

    .answer-body h3:first-child { margin-top: 0; }
    .answer-body p { margin: 8px 0; }
    .answer-body ul { margin: 8px 0; padding-left: 20px; }
    .answer-body li { margin: 5px 0; }

    .kv-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 8px 16px;
      margin: 10px 0 14px;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: #f7faf8;
      font-size: 13px;
    }

    .kv-item strong { display: block; font-size: 11.5px; color: var(--sage-deep); }
    .kv-item span { color: var(--ink); word-break: break-word; }

    .image-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 12px;
      margin-bottom: 14px;
    }

    .img-card {
      margin: 0;
      border-radius: 12px;
      border: 1px solid var(--line);
      overflow: hidden;
      background: #fff;
    }

    .img-frame {
      aspect-ratio: 4 / 3;
      background: #eef4f0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .img-frame img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }

    .img-caption {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-top: 1px solid var(--line);
      background: #fafcfb;
    }

    .img-title { font-size: 13px; font-weight: 600; color: var(--ink); }
    .img-sub { font-size: 11.5px; color: var(--muted); margin-top: 2px; }

    .img-actions { display: flex; gap: 7px; flex-shrink: 0; }

    .btn-outline, .btn-primary {
      padding: 6px 11px;
      border-radius: 8px;
      font: 600 12px "Manrope", sans-serif;
      cursor: pointer;
      white-space: nowrap;
    }

    .btn-outline {
      border: 1px solid var(--line);
      background: #fff;
      color: var(--ink);
    }

    .btn-outline:hover { border-color: var(--sage); color: var(--sage-deep); }

    .btn-primary {
      border: 0;
      background: var(--sage);
      color: #fff;
    }

    .btn-primary:hover { background: var(--sage-deep); }

    .sources-wrap {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid rgba(205, 218, 211, 0.75);
    }

    .sources-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--sage-deep);
      margin-bottom: 8px;
    }

    .sources-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 8px;
    }

    .source-link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 11px;
      border-radius: 9px;
      border: 1px solid var(--line);
      background: #f6f9f7;
      color: var(--ink);
      text-decoration: none;
      font-size: 12px;
      font-weight: 500;
    }

    .source-link:hover { border-color: var(--sage); background: #fff; }

    .composer-dock {
      position: sticky;
      bottom: 0;
      margin-top: 22px;
      padding: 12px 0 4px;
      background: linear-gradient(to top, #eef4f0 70%, transparent);
    }

    .style-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 8px;
      font-size: 12px;
      color: var(--muted);
    }

    .segmented {
      display: inline-flex;
      gap: 4px;
      padding: 3px;
      border-radius: 9px;
      border: 1px solid var(--line);
      background: rgba(255,255,255,0.88);
    }

    .seg-btn {
      border: 0;
      padding: 5px 10px;
      border-radius: 6px;
      background: transparent;
      color: var(--muted);
      font: 600 12px "Manrope", sans-serif;
      cursor: pointer;
      white-space: nowrap;
    }

    .seg-btn.active { background: var(--sage); color: #fff; }

    .composer-box {
      padding: 10px;
      border-radius: 16px;
      border: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.96);
      box-shadow: 0 8px 26px rgba(55, 83, 72, 0.08);
    }

    .url-row {
      display: none;
      align-items: center;
      gap: 8px;
      padding: 2px 6px 9px;
      margin-bottom: 8px;
      border-bottom: 1px solid rgba(205, 218, 211, 0.75);
    }

    .url-row.visible { display: flex; }

    .url-row input {
      width: 100%;
      border: 0;
      outline: 0;
      background: transparent;
      color: var(--ink);
      font: 500 13.5px "IBM Plex Mono", monospace;
    }

    .input-row {
      display: flex;
      align-items: flex-end;
      gap: 10px;
    }

    .input-row textarea {
      flex: 1;
      min-height: 42px;
      max-height: 140px;
      resize: none;
      border: 0;
      outline: 0;
      padding: 9px 8px;
      background: transparent;
      color: var(--ink);
      font: 500 14.5px "Manrope", sans-serif;
      line-height: 1.5;
    }

    .send-btn {
      height: 44px;
      padding: 0 18px;
      border: 0;
      border-radius: 11px;
      background: var(--sage);
      color: #fff;
      font: 600 13.5px "Manrope", sans-serif;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .send-btn:hover:not(:disabled) { background: var(--sage-deep); }
    .send-btn:disabled { opacity: 0.52; cursor: not-allowed; }

    .composer-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: 8px;
      padding: 0 4px;
      font-size: 12px;
      color: var(--muted);
    }

    .loading-row {
      padding: 14px 18px;
      border-radius: 14px;
      border: 1px solid var(--line);
      background: rgba(255,255,255,0.86);
      color: var(--sage-deep);
      font-size: 13.5px;
      font-weight: 600;
    }

    .lightbox {
      position: fixed;
      inset: 0;
      z-index: 60;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 18px;
      background: rgba(36, 51, 58, 0.78);
    }

    .lightbox.open { display: flex; }

    .lightbox-panel {
      width: min(880px, 100%);
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      border-radius: 16px;
      border: 1px solid var(--line);
      background: #fff;
    }

    .lightbox-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 18px;
      border-bottom: 1px solid var(--line);
    }

    .lightbox-body {
      flex: 1;
      overflow: auto;
      padding: 16px;
      background: #eef4f0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .lightbox-body img {
      max-width: 100%;
      max-height: 68vh;
      border-radius: 8px;
      object-fit: contain;
    }

    .drawer-backdrop {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 40;
      background: rgba(36, 51, 58, 0.32);
    }

    button:focus-visible, input:focus-visible, textarea:focus-visible {
      outline: 2px solid var(--sage);
      outline-offset: 2px;
    }

    @media (max-width: 920px) {
      .layout { grid-template-columns: 1fr; }
      .sidebar {
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        width: 280px;
        z-index: 50;
        transform: translateX(-105%);
        transition: transform 0.22s ease;
      }
      .sidebar.open { transform: translateX(0); }
      .drawer-backdrop.open { display: block; }
      .menu-toggle, .mobile-close { display: inline-grid; place-items: center; }
      .topbar { padding: 12px 16px; }
      .workspace { padding: 20px 16px 26px; }
      .starters { grid-template-columns: 1fr; }
      .msg-user { max-width: 92%; }
    }
  </style>
</head>
<body>
  <div id="drawerBackdrop" class="drawer-backdrop"></div>
  <div class="layout">
    <aside id="sidebar" class="sidebar">
      <div class="brand">
        <div class="brand-left">
          <div class="brand-mark">L</div>
          <span class="brand-name">Lumina Q&amp;A</span>
        </div>
        <button id="mobileClose" class="mobile-close" type="button" aria-label="Close navigation">&times;</button>
      </div>

      <button id="newChatBtn" class="new-chat-btn" type="button">+ New Conversation</button>

      <div>
        <p class="section-label">Workspace Tools</p>
        <div class="mode-list" id="modeList">
          <button class="mode-btn active" type="button" data-mode="smart">
            <span class="mode-title">Live Q&amp;A</span>
            <span class="mode-desc">Real-time detailed answers</span>
          </button>
          <button class="mode-btn" type="button" data-mode="url">
            <span class="mode-title">URL Inspector</span>
            <span class="mode-desc">Complete website details</span>
          </button>
          <button class="mode-btn" type="button" data-mode="image">
            <span class="mode-title">Image Studio</span>
            <span class="mode-desc">Direct visual images (no links)</span>
          </button>
          <button class="mode-btn" type="button" data-mode="documents">
            <span class="mode-title">Document Q&amp;A</span>
            <span class="mode-desc">Ask PDF, DOCX, TXT, MD</span>
          </button>
        </div>
      </div>

      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;padding:0 4px;">
          <p class="section-label" style="margin:0;">Documents (<span id="docCountSide" class="tabular">0</span>)</p>
          <button id="clearDocsBtn" class="icon-btn" type="button" hidden>Clear all</button>
        </div>
        <label id="uploadZone" class="upload-zone" tabindex="0">
          <input id="fileInput" type="file" accept=".pdf,.docx,.txt,.md,.csv,.json" multiple />
          <strong id="uploadTitle">Upload documents</strong>
          <span>PDF, DOCX, TXT or MD</span>
        </label>
        <div id="uploadNotice"></div>
        <div id="fileList" class="file-list"></div>
      </div>

      <div>
        <p class="section-label">Recent History</p>
        <div id="historyList" class="history-list"></div>
      </div>
    </aside>

    <div class="main-col">
      <header class="topbar">
        <div class="topbar-left">
          <button id="menuToggle" class="menu-toggle" type="button" aria-label="Open menu">&#9776;</button>
          <span class="crumb-brand">Lumina Q&amp;A</span>
          <span class="crumb-sep">/</span>
          <span id="crumbMode" class="crumb-mode">Live Q&amp;A</span>
        </div>
        <button id="clearChatBtn" class="topbar-action" type="button" hidden>Clear Chat</button>
      </header>

      <main class="workspace">
        <section>
          <h1 id="pageHeading">Ask anything, live &amp; detailed</h1>
          <p id="pageSubtitle" class="subtitle">
            Real-time accurate answers, deep follow-up explanations, complete URL analysis, direct visual images, and document Q&amp;A — right inside Brave.
          </p>

          <div class="summary-strip">
            <div><strong id="docCount" class="tabular">0</strong> <span>documents</span></div>
            <div><strong id="passageCount" class="tabular">0</strong> <span>passages indexed</span></div>
            <div><strong>Live Web</strong> <span>+ Direct Images</span></div>
          </div>
        </section>

        <section id="stream" class="stream"></section>

        <section class="composer-dock">
          <div id="styleBar" class="style-bar" hidden>
            <span>Visual style preference</span>
            <div class="segmented" id="styleSegment">
              <button class="seg-btn active" type="button" data-style="auto">Auto Match</button>
              <button class="seg-btn" type="button" data-style="photo">Real Photo</button>
              <button class="seg-btn" type="button" data-style="illustration">Custom Artwork</button>
            </div>
          </div>

          <form id="composerForm" class="composer-box">
            <div id="urlRow" class="url-row">
              <span style="color:var(--sage-deep);font-weight:700;font-size:13px;">URL</span>
              <input id="urlInput" type="text" placeholder="https://example.com" autocomplete="off" />
            </div>
            <div class="input-row">
              <textarea id="questionInput" rows="1" placeholder="Ask any question, paste a URL, or request an image (English / Tamil / Tanglish)..."></textarea>
              <button id="sendBtn" class="send-btn" type="submit">Ask &rarr;</button>
            </div>
          </form>

          <div class="composer-footer">
            <span id="footerHint">Auto-detects URLs, direct image requests, live weather, news, and uploaded documents.</span>
          </div>
        </section>
      </main>
    </div>
  </div>

  <div id="lightbox" class="lightbox" role="dialog" aria-modal="true">
    <div class="lightbox-panel">
      <div class="lightbox-head">
        <div class="truncate">
          <div id="lbTitle" style="font-family:'DM Serif Display',serif;font-size:19px;"></div>
          <div id="lbSub" style="font-size:12px;color:var(--muted);"></div>
        </div>
        <div style="display:flex;gap:8px;flex-shrink:0;">
          <button id="lbDownload" class="btn-primary" type="button">Download PNG</button>
          <button id="lbClose" class="btn-outline" type="button">Close</button>
        </div>
      </div>
      <div class="lightbox-body">
        <img id="lbImg" alt="" referrerpolicy="no-referrer" />
      </div>
    </div>
  </div>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js"></script>
  <script>
    (function () {
      const STORAGE_KEY = "lumina_standalone_threads_v1";
      const STOP_WORDS = new Set([
        "a","an","and","are","as","at","be","by","for","from","how","in","is","it","of","on","or","that","the","this","to","was","what","when","where","which","who","why","with",
        "tell","me","about","give","show","explain","details","detail","full","complete","info","information","please","can","you",
        "enna","yenna","pathi","pathiyana","sollu","sollunga","kodu","kodunga","thaa","tharuvaya","details","ya","la","nu","oru","nan","yennaku","ennaku"
      ]);

      const MODE_META = {
        smart: {
          crumb: "Live Q&A",
          heading: "Ask anything, live & detailed",
          subtitle: "Real-time accurate answers, deep follow-up explanations, complete URL analysis, direct visual images, and document Q&A.",
          placeholder: "Ask any question, paste a URL, or request an image (English / Tamil / Tanglish)...",
          btn: "Ask →",
          hint: "Auto-detects URLs, direct image requests, live weather, news, and uploaded documents.",
          starters: [
            { label: "Explain Artificial Intelligence in full detail", prompt: "Explain Artificial Intelligence in full detail" },
            { label: "Show an actual image of Taj Mahal", prompt: "Give me an image of Taj Mahal" },
            { label: "Complete details about https://www.nasa.gov", prompt: "Give complete details about https://www.nasa.gov" },
            { label: "Live weather in Chennai today", prompt: "Live weather in Chennai today" }
          ]
        },
        url: {
          crumb: "URL Inspector",
          heading: "Complete URL intelligence",
          subtitle: "Paste any public website link to get its overview, live metadata, preview visual, page details, and full background.",
          placeholder: "Optional: What specific detail do you want from this URL?",
          btn: "Analyze →",
          hint: "Enter any public https:// URL to inspect complete site details.",
          starters: [
            { label: "Inspect https://www.wikipedia.org", url: "https://www.wikipedia.org", prompt: "Give full details about this website" },
            { label: "Inspect https://www.nasa.gov", url: "https://www.nasa.gov", prompt: "Explain everything on this site" },
            { label: "Inspect https://github.com", url: "https://github.com", prompt: "Summarize platform features and purpose" },
            { label: "Inspect https://developer.mozilla.org", url: "https://developer.mozilla.org", prompt: "Overview and key developer resources" }
          ]
        },
        image: {
          crumb: "Image Studio",
          heading: "Direct visual image studio",
          subtitle: "Request any photograph, landmark, wildlife, diagram, or artwork and receive the actual image directly here — never a text link.",
          placeholder: "Describe the image you want (e.g., Marina Beach Chennai, Royal Bengal tiger, Solar system diagram)...",
          btn: "Show Image →",
          hint: "Actual visual images render directly inside chat with one-click PNG download.",
          starters: [
            { label: "Marina Beach, Chennai photograph", prompt: "Marina Beach Chennai" },
            { label: "Royal Bengal Tiger photo", prompt: "Royal Bengal Tiger" },
            { label: "Brihadisvara Temple Thanjavur", prompt: "Brihadisvara Temple Thanjavur" },
            { label: "Solar System visual diagram", prompt: "Solar System visual diagram artwork" }
          ]
        },
        documents: {
          crumb: "Document Q&A",
          heading: "Document Q&A",
          subtitle: "Upload PDF, DOCX, TXT, or Markdown files in the sidebar and ask detailed questions grounded in your documents.",
          placeholder: "Ask a detailed question about your uploaded documents...",
          btn: "Ask Docs →",
          hint: "Answers retrieve and cite exact passages from your uploaded files.",
          starters: [
            { label: "Summarize all uploaded documents", prompt: "Give a detailed summary of all uploaded documents" },
            { label: "Extract key numbers, dates, and highlights", prompt: "List all important numbers, dates, and key facts in the documents" }
          ]
        }
      };

      const state = {
        mode: "smart",
        imageStyle: "auto",
        documents: [],
        threads: loadThreads(),
        activeThreadId: null,
        lastTopic: "",
        lastSections: [],
        busy: false,
        lightboxItem: null
      };
      state.activeThreadId = state.threads[0].id;

      const el = {
        sidebar: document.getElementById("sidebar"),
        drawerBackdrop: document.getElementById("drawerBackdrop"),
        menuToggle: document.getElementById("menuToggle"),
        mobileClose: document.getElementById("mobileClose"),
        modeList: document.getElementById("modeList"),
        newChatBtn: document.getElementById("newChatBtn"),
        clearChatBtn: document.getElementById("clearChatBtn"),
        crumbMode: document.getElementById("crumbMode"),
        pageHeading: document.getElementById("pageHeading"),
        pageSubtitle: document.getElementById("pageSubtitle"),
        docCount: document.getElementById("docCount"),
        docCountSide: document.getElementById("docCountSide"),
        passageCount: document.getElementById("passageCount"),
        uploadZone: document.getElementById("uploadZone"),
        uploadTitle: document.getElementById("uploadTitle"),
        uploadNotice: document.getElementById("uploadNotice"),
        fileInput: document.getElementById("fileInput"),
        fileList: document.getElementById("fileList"),
        clearDocsBtn: document.getElementById("clearDocsBtn"),
        historyList: document.getElementById("historyList"),
        stream: document.getElementById("stream"),
        styleBar: document.getElementById("styleBar"),
        styleSegment: document.getElementById("styleSegment"),
        composerForm: document.getElementById("composerForm"),
        urlRow: document.getElementById("urlRow"),
        urlInput: document.getElementById("urlInput"),
        questionInput: document.getElementById("questionInput"),
        sendBtn: document.getElementById("sendBtn"),
        footerHint: document.getElementById("footerHint"),
        lightbox: document.getElementById("lightbox"),
        lbTitle: document.getElementById("lbTitle"),
        lbSub: document.getElementById("lbSub"),
        lbImg: document.getElementById("lbImg"),
        lbDownload: document.getElementById("lbDownload"),
        lbClose: document.getElementById("lbClose")
      };

      function createId(prefix) {
        return prefix + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
      }

      function createThread() {
        return { id: createId("t"), title: "New conversation", updatedAt: Date.now(), messages: [] };
      }

      function loadThreads() {
        try {
          const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
          if (Array.isArray(parsed) && parsed.length) return parsed;
        } catch {}
        return [createThread()];
      }

      function saveThreads() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state.threads.slice(0, 18)));
        } catch {}
      }

      function getActiveThread() {
        return state.threads.find(t => t.id === state.activeThreadId) || state.threads[0];
      }

      function formatTime(ts) {
        return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }

      function formatSize(bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
      }

      function isSafeHttpUrl(raw) {
        try {
          const u = new URL(raw);
          return u.protocol === "http:" || u.protocol === "https:";
        } catch {
          return false;
        }
      }

      function validatePublicUrl(raw) {
        const trimmed = (raw || "").trim();
        if (!trimmed) return { ok: false, reason: "Please enter a website URL." };
        const candidate = /^https?:\\/\\//i.test(trimmed) ? trimmed : "https://" + trimmed;
        let u;
        try { u = new URL(candidate); } catch { return { ok: false, reason: "Invalid URL format. Example: https://example.com" }; }
        if (u.protocol !== "http:" && u.protocol !== "https:") return { ok: false, reason: "Only http:// and https:// URLs are supported." };
        const host = u.hostname.toLowerCase();
        if (
          host === "localhost" ||
          host.endsWith(".local") ||
          host.endsWith(".internal") ||
          /^(127\\.|10\\.|192\\.168\\.|169\\.254\\.|172\\.(1[6-9]|2\\d|3[01])\\.)/.test(host) ||
          !host.includes(".")
        ) {
          return { ok: false, reason: "Private or local network URLs cannot be inspected." };
        }
        return { ok: true, url: u.toString(), host };
      }

      function extractUrls(text) {
        const matches = text.match(/https?:\\/\\/[^\\s<>()[\\]"']+/gi) || [];
        const out = [];
        for (const m of matches) {
          const cleaned = m.replace(/[.,;!?]+$/, "");
          const v = validatePublicUrl(cleaned);
          if (v.ok && !out.includes(v.url)) out.push(v.url);
        }
        return out;
      }

      function looksLikeImageRequest(q) {
        const s = q.toLowerCase().trim();
        if (/https?:\\/\\//i.test(s)) return false;
        return (
          /\\b(generate|create|draw|make|show|give|send|paint|design|render|sketch)\\b.{0,30}\\b(image|images|photo|photos|picture|pictures|pic|pics|wallpaper|illustration|diagram|logo|poster|artwork|drawing)\\b/i.test(s) ||
          /\\b(image|photo|picture|pic|wallpaper|diagram|logo|poster)\\s+(of|for|about|showing)\\b/i.test(s) ||
          /\\b(image|photo|picture|padam|pic)\\s*(ya|a|ah)?\\s*(kodu|thaa|tha|venum|kaatu|kaattu|send|show|give)\\b/i.test(s) ||
          /\\b(kodu|thaa|venum|kaatu)\\b.{0,20}\\b(image|photo|picture|padam|pic)\\b/i.test(s) ||
          /^(image|photo|picture|pic)\\s*[:\\-]\\s*/i.test(s)
        );
      }

      function cleanTopicQuery(raw) {
        let s = raw
          .replace(/https?:\\/\\/\\S+/gi, " ")
          .replace(/\\b(generate|create|draw|make|show|give|send|paint|design|render|sketch|explain|tell me about|what is|who is|where is|details about|complete details|full details|in full detail|in detail|please|ennaku|yennaku|pathi|pathiyana|yellamai|sollu|sollunga|kodu|kodunga|thaa|venum|image|images|photo|photos|picture|pictures|pic|pics|padam|wallpaper|diagram|artwork|illustration|of|for|about|showing|an|a|the)\\b/gi, " ")
          .replace(/[?!.,:;]+/g, " ")
          .replace(/\\s+/g, " ")
          .trim();
        return s || raw.trim();
      }

      function isFollowUpDetailRequest(q) {
        const s = q.toLowerCase().trim();
        return (
          state.lastTopic &&
          s.length < 70 &&
          /\\b(more detail|more details|explain more|tell me more|deep|deeper|next|continue|elaborate|full details|in detail|details ya|innum|athu pathi|still more|expand)\\b/i.test(s)
        );
      }

      async function fetchJson(url, timeoutMs) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs || 9000);
        try {
          const res = await fetch(url, { signal: controller.signal });
          if (!res.ok) throw new Error("HTTP " + res.status);
          return await res.json();
        } finally {
          clearTimeout(timer);
        }
      }

      async function tryLocalApi(endpoint, payload) {
        if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return null;
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          if (!res.ok) return null;
          return await res.json();
        } catch {
          return null;
        }
      }

      // 1. Live Weather via Open-Meteo (free, CORS-open, real-time)
      async function tryLiveWeather(question) {
        const m = question.match(/(?:weather|temperature|forecast|climate|mazhai|veiyil)(?:\\s+in|\\s+at|\\s+for|\\s+of)?\\s+([a-zA-Z\\s]{2,40})/i) ||
                  question.match(/^([a-zA-Z\\s]{2,35})\\s+(?:weather|temperature|forecast)\\b/i);
        if (!m) return null;
        const place = m[1].replace(/\\b(today|now|live|currently|right now)\\b/gi, "").trim();
        if (!place) return null;

        try {
          const geo = await fetchJson("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(place) + "&count=1&language=en&format=json");
          const loc = geo.results && geo.results[0];
          if (!loc) return null;

          const w = await fetchJson(
            "https://api.open-meteo.com/v1/forecast?latitude=" + loc.latitude + "&longitude=" + loc.longitude +
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto"
          );
          const cur = w.current || {};
          const daily = w.daily || {};
          const weatherCodes = {
            0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
            45: "Foggy", 48: "Rime fog", 51: "Light drizzle", 53: "Moderate drizzle",
            61: "Light rain", 63: "Moderate rain", 65: "Heavy rain", 80: "Rain showers",
            95: "Thunderstorm"
          };
          const cond = weatherCodes[cur.weather_code] || "Current atmospheric conditions";
          return {
            modeLabel: "Live Weather",
            kv: [
              { k: "Location", v: loc.name + (loc.admin1 ? ", " + loc.admin1 : "") + ", " + loc.country },
              { k: "Temperature", v: cur.temperature_2m + " °C (Feels like " + cur.apparent_temperature + " °C)" },
              { k: "Condition", v: cond },
              { k: "Humidity & Wind", v: cur.relative_humidity_2m + "% humidity · " + cur.wind_speed_10m + " km/h wind" },
              { k: "Today High / Low", v: (daily.temperature_2m_max?.[0] ?? "-") + " °C / " + (daily.temperature_2m_min?.[0] ?? "-") + " °C" },
              { k: "Rain Chance", v: (daily.precipitation_probability_max?.[0] ?? 0) + "%" }
            ],
            sections: [
              {
                heading: "Live Weather Overview",
                paragraphs: [
                  "Right now in " + loc.name + ", " + loc.country + ", the temperature is " + cur.temperature_2m + " °C with " + cond.toLowerCase() + ". Relative humidity is " + cur.relative_humidity_2m + "% and wind speed is " + cur.wind_speed_10m + " km/h."
                ],
                bullets: (daily.time || []).slice(0, 4).map((day, idx) =>
                  day + ": High " + daily.temperature_2m_max[idx] + " °C · Low " + daily.temperature_2m_min[idx] + " °C · Rain chance " + (daily.precipitation_probability_max?.[idx] ?? 0) + "%"
                )
              }
            ],
            sources: [{ title: "Open-Meteo Live Forecast", url: "https://open-meteo.com" }]
          };
        } catch {
          return null;
        }
      }

      // 2. Live Detailed Knowledge via Wikipedia + Wikidata + DuckDuckGo
      async function answerLiveQuestion(question) {
        // Check follow-up expansion first
        if (isFollowUpDetailRequest(question) && state.lastSections.length > 0) {
          const nextBatch = state.lastSections.splice(0, 4);
          return {
            modeLabel: "Deep Follow-up Details",
            sections: nextBatch,
            sources: [{ title: "Wikipedia — " + state.lastTopic, url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(state.lastTopic.replace(/ /g, "_")) }]
          };
        }

        // Check live weather
        const weather = await tryLiveWeather(question);
        if (weather) return weather;

        // Check live dictionary definition
        const defMatch = question.match(/^(?:define|meaning of|what does)\\s+([a-zA-Z-]+)(?:\\s+mean)?[?]?$/i);
        if (defMatch) {
          try {
            const dict = await fetchJson("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(defMatch[1]));
            const entry = dict[0];
            if (entry && entry.meanings) {
              const sections = entry.meanings.slice(0, 3).map(m => ({
                heading: entry.word + " (" + m.partOfSpeech + ")",
                paragraphs: [],
                bullets: (m.definitions || []).slice(0, 4).map(d => d.definition + (d.example ? " — Example: \\"" + d.example + "\\"" : ""))
              }));
              return {
                modeLabel: "Live Dictionary",
                sections,
                sources: [{ title: "Free Dictionary API — " + entry.word, url: "https://dictionaryapi.dev" }]
              };
            }
          } catch {}
        }

        const cleaned = cleanTopicQuery(question);
        const searchTerm = cleaned.length >= 2 ? cleaned : question;
        const isTamilScript = /[\\u0B80-\\u0BFF]/.test(question);
        const wikiHost = isTamilScript ? "ta.wikipedia.org" : "en.wikipedia.org";

        const searchData = await fetchJson(
          "https://" + wikiHost + "/w/api.php?action=query&list=search&srsearch=" +
          encodeURIComponent(searchTerm) + "&srlimit=5&format=json&origin=*"
        );
        const hits = searchData.query?.search || [];

        if (!hits.length) {
          // Try English Wikipedia fallback if Tamil search returned empty
          if (wikiHost !== "en.wikipedia.org") {
            const enFallback = await fetchJson(
              "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
              encodeURIComponent(searchTerm) + "&srlimit=5&format=json&origin=*"
            );
            if (enFallback.query?.search?.length) {
              hits.push(...enFallback.query.search);
            }
          }
        }

        if (!hits.length) {
          return {
            modeLabel: "Live Web Search",
            sections: [{
              heading: "No direct encyclopedia match found",
              paragraphs: [
                "Try rephrasing with key English or Tamil topic keywords (for example: \\"Chandrayaan-3 mission\\", \\"Weather in Chennai\\", or paste any full https:// URL for complete page analysis)."
              ],
              bullets: []
            }],
            sources: []
          };
        }

        const topTitle = hits[0].title;
        const detailData = await fetchJson(
          "https://" + wikiHost + "/w/api.php?action=query&titles=" + encodeURIComponent(topTitle) +
          "&prop=extracts|pageimages|info&inprop=url&explaintext=1&piprop=thumbnail&pithumbsize=900&format=json&origin=*"
        );
        const pages = Object.values(detailData.query?.pages || {});
        const page = pages[0] || {};
        const fullExtract = page.extract || "";
        const canonicalUrl = page.fullurl || ("https://" + wikiHost + "/wiki/" + encodeURIComponent(topTitle.replace(/ /g, "_")));

        // Parse full extract into structured sections
        const rawParts = fullExtract.split(/\\n==\\s*([^=]+?)\\s*==\\n/);
        const introText = (rawParts[0] || "").trim();
        const introParas = introText.split(/\\n+/).map(p => p.trim()).filter(Boolean).slice(0, 3);

        const allSections = [];
        for (let i = 1; i < rawParts.length; i += 2) {
          const secTitle = (rawParts[i] || "").trim();
          const secBody = (rawParts[i + 1] || "").trim();
          if (!secBody || /^(see also|references|external links|further reading|notes|bibliography)$/i.test(secTitle)) continue;
          const cleanBody = secBody.replace(/===\\s*([^=]+?)\\s*===/g, "$1:").trim();
          const paras = cleanBody.split(/\\n+/).map(p => p.trim()).filter(p => p.length > 25).slice(0, 3);
          if (paras.length) {
            allSections.push({ heading: secTitle, paragraphs: paras, bullets: [] });
          }
        }

        state.lastTopic = topTitle;
        state.lastSections = allSections.slice(3);

        const sections = [
          {
            heading: topTitle + " — Detailed Overview",
            paragraphs: introParas.length ? introParas : [hits[0].snippet.replace(/<[^>]+>/g, "")],
            bullets: []
          },
          ...allSections.slice(0, 3)
        ];

        if (hits.length > 1) {
          sections.push({
            heading: "Related Live Topics",
            paragraphs: [],
            bullets: hits.slice(1, 5).map(h => h.title + " — " + h.snippet.replace(/<[^>]+>/g, ""))
          });
        }

        if (state.lastSections.length > 0) {
          sections.push({
            heading: "Want even deeper details?",
            paragraphs: ["Ask \\"more details\\" or \\"next\\" to read " + state.lastSections.length + " additional sections on " + topTitle + "."],
            bullets: []
          });
        }

        const sources = [{ title: topTitle + " (Wikipedia)", url: canonicalUrl }];
        hits.slice(1, 4).forEach(h => {
          sources.push({
            title: h.title,
            url: "https://" + wikiHost + "/wiki/" + encodeURIComponent(h.title.replace(/ /g, "_"))
          });
        });

        return {
          modeLabel: "Live Knowledge Search",
          sections,
          sources
        };
      }

      // 3. Complete URL Inspector via Microlink Live Metadata + Wikipedia Domain Dossier
      async function analyzeUrlLive(rawUrl, focusQuestion) {
        const check = validatePublicUrl(rawUrl);
        if (!check.ok) throw new Error(check.reason);

        const hostClean = check.host.replace(/^www\\./, "");
        const brandName = hostClean.split(".")[0];

        const [metaRes, wikiRes] = await Promise.allSettled([
          fetchJson("https://api.microlink.io/?url=" + encodeURIComponent(check.url), 10000),
          fetchJson(
            "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
            encodeURIComponent(hostClean) + "&srlimit=3&format=json&origin=*",
            8000
          )
        ]);

        const meta = metaRes.status === "fulfilled" && metaRes.value?.status === "success"
          ? metaRes.value.data
          : null;

        let wikiOverview = "";
        let wikiUrl = "";
        let wikiTitle = "";
        if (wikiRes.status === "fulfilled" && wikiRes.value?.query?.search?.length) {
          wikiTitle = wikiRes.value.query.search[0].title;
          try {
            const wPage = await fetchJson(
              "https://en.wikipedia.org/w/api.php?action=query&titles=" + encodeURIComponent(wikiTitle) +
              "&prop=extracts|info&inprop=url&exintro=1&explaintext=1&format=json&origin=*",
              7000
            );
            const first = Object.values(wPage.query?.pages || {})[0];
            if (first?.extract) {
              wikiOverview = first.extract.trim();
              wikiUrl = first.fullurl || "";
            }
          } catch {}
        }

        const kv = [
          { k: "Inspected URL", v: meta?.url || check.url },
          { k: "Page Title", v: meta?.title || hostClean },
          { k: "Domain / Publisher", v: meta?.publisher || hostClean },
          { k: "Language", v: meta?.lang ? meta.lang.toUpperCase() : "Web Standard" }
        ];
        if (meta?.author) kv.push({ k: "Author", v: meta.author });
        if (meta?.date) kv.push({ k: "Published / Updated", v: new Date(meta.date).toLocaleDateString() });

        const sections = [];
        sections.push({
          heading: "Overview & Core Purpose",
          paragraphs: [
            meta?.description
              ? meta.description
              : "Live inspection completed for " + check.url + " (" + hostClean + ").",
            focusQuestion ? "Requested focus: " + focusQuestion : ""
          ].filter(Boolean),
          bullets: []
        });

        if (wikiOverview) {
          sections.push({
            heading: "Complete Background & Platform Details (" + wikiTitle + ")",
            paragraphs: wikiOverview.split(/\\n+/).filter(Boolean).slice(0, 3),
            bullets: []
          });
        }

        const parsedUrl = new URL(check.url);
        const pathParts = parsedUrl.pathname.split("/").filter(Boolean);
        sections.push({
          heading: "URL Structure & Technical Summary",
          paragraphs: [],
          bullets: [
            "Protocol: " + parsedUrl.protocol.replace(":", "").toUpperCase() + (parsedUrl.protocol === "https:" ? " (Encrypted connection)" : " (Unencrypted HTTP)"),
            "Host: " + parsedUrl.hostname,
            "Path depth: " + (pathParts.length ? "/" + pathParts.join("/") : "Homepage (root)"),
            "Brand / Organization identifier: " + (meta?.publisher || brandName)
          ]
        });

        const images = [];
        if (meta?.image?.url && isSafeHttpUrl(meta.image.url)) {
          images.push({
            url: meta.image.url,
            title: meta.title || hostClean,
            kind: "photo",
            attribution: "Live Page Visual Preview"
          });
        }

        const sources = [{ title: meta?.title || hostClean, url: check.url }];
        if (wikiUrl) sources.push({ title: wikiTitle + " — Background", url: wikiUrl });

        return {
          modeLabel: "Full URL Inspector",
          analyzedUrl: check.url,
          kv,
          images,
          sections,
          sources
        };
      }

      // 4. Direct Visual Image Engine (REAL photos rendered directly as <img> + custom Canvas/SVG artwork — NEVER links!)
      function createCanvasArtworkDataUrl(title, prompt) {
        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 768;
        const ctx = canvas.getContext("2d");

        // Hash prompt to deterministic harmonious editorial palette
        let hash = 0;
        for (let i = 0; i < prompt.length; i++) hash = ((hash << 5) - hash) + prompt.charCodeAt(i);
        const palettes = [
          ["#1f3a44", "#4d786b", "#9ec1b3", "#eef4ef"],
          ["#2b2d42", "#6c6996", "#b8b4d8", "#f3f1f8"],
          ["#3c2f2f", "#8a5a44", "#d9a074", "#faf2ea"],
          ["#1a365d", "#3182ce", "#90cdf4", "#ebf8ff"]
        ];
        const pal = palettes[Math.abs(hash) % palettes.length];

        const bg = ctx.createLinearGradient(0, 0, 1024, 768);
        bg.addColorStop(0, pal[0]);
        bg.addColorStop(0.55, pal[1]);
        bg.addColorStop(1, pal[2]);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 1024, 768);

        // Atmospheric glow
        const rad = ctx.createRadialGradient(512, 310, 20, 512, 310, 360);
        rad.addColorStop(0, "rgba(255,255,255,0.34)");
        rad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, 1024, 768);

        // Layered geometric composition
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = pal[3];
        ctx.beginPath();
        ctx.arc(512, 310, 210, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.32;
        ctx.beginPath();
        ctx.moveTo(0, 560);
        ctx.bezierCurveTo(280, 420, 620, 620, 1024, 470);
        ctx.lineTo(1024, 768);
        ctx.lineTo(0, 768);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Crisp center emblem
        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(512, 310, 128, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "600 44px Georgia, serif";
        ctx.textAlign = "center";
        const displayTitle = title.length > 34 ? title.slice(0, 32) + "…" : title;
        ctx.fillText(displayTitle, 512, 565);

        ctx.fillStyle = "rgba(255,255,255,0.82)";
        ctx.font = "500 20px Manrope, sans-serif";
        ctx.fillText("Lumina Visual Studio · Direct Rendered Artwork", 512, 610);

        return canvas.toDataURL("image/png");
      }

      async function fetchDirectVisualImages(prompt, stylePref) {
        const subject = cleanTopicQuery(prompt);
        const images = [];
        let caption = "";

        const wantsArt = stylePref === "illustration" || (
          stylePref === "auto" &&
          /\\b(logo|poster|abstract|emblem|icon|minimalist artwork)\\b/i.test(prompt)
        );

        if (!wantsArt) {
          // 1. Wikipedia high-res PageImages (exact subject match)
          try {
            const wiki = await fetchJson(
              "https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=" +
              encodeURIComponent(subject) +
              "&gsrlimit=5&prop=pageimages|extracts&exintro=1&explaintext=1&exsentences=2&piprop=thumbnail&pithumbsize=1200&format=json&origin=*"
            );
            const pages = Object.values(wiki.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
            for (const p of pages) {
              const src = p.thumbnail?.source;
              if (src && !src.toLowerCase().endsWith(".svg") && (p.thumbnail.width || 0) >= 260) {
                images.push({
                  url: src,
                  title: p.title || subject,
                  kind: "photo",
                  attribution: "Wikimedia Commons / Wikipedia"
                });
                if (!caption && p.extract) caption = p.extract;
                if (images.length >= 2) break;
              }
            }
          } catch {}

          // 2. Wikimedia Commons high-res bitmap search
          if (images.length < 2) {
            try {
              const commons = await fetchJson(
                "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=" +
                encodeURIComponent(subject + " filetype:bitmap") +
                "&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1200&format=json&origin=*"
              );
              const pages = Object.values(commons.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
              for (const p of pages) {
                const info = p.imageinfo?.[0];
                const src = info?.thumburl || info?.url;
                if (src && info?.mime?.startsWith("image/") && !images.some(x => x.url === src)) {
                  images.push({
                    url: src,
                    title: (p.title || subject).replace(/^File:/i, "").replace(/\\.[^.]+$/, "").replace(/_/g, " "),
                    kind: "photo",
                    attribution: "Wikimedia Commons"
                  });
                  if (images.length >= 2) break;
                }
              }
            } catch {}
          }
        }

        if (images.length === 0) {
          const dataUrl = createCanvasArtworkDataUrl(subject || "Custom Visual", prompt);
          images.push({
            url: dataUrl,
            title: subject || "Custom Visual Artwork",
            kind: "illustration",
            attribution: "Generated Directly in Browser"
          });
          caption = "Direct visual artwork created for \\"" + prompt + "\\".";
        }

        return {
          modeLabel: images[0].kind === "photo" ? "Direct Visual Photo" : "Direct Visual Artwork",
          images,
          sections: caption
            ? [{ heading: subject, paragraphs: [caption], bullets: [] }]
            : [],
          sources: []
        };
      }

      // 5. Document Q&A (PDF, DOCX, TXT, MD)
      async function extractFileText(file) {
        const ext = (file.name.split(".").pop() || "").toLowerCase();
        if (ext === "txt" || ext === "md" || ext === "csv" || ext === "json") return file.text();
        if (ext === "pdf") {
          if (!window.pdfjsLib) throw new Error("PDF reader unavailable offline.");
          window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
          const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
          const pages = [];
          for (let p = 1; p <= pdf.numPages; p++) {
            const page = await pdf.getPage(p);
            const tc = await page.getTextContent();
            const txt = tc.items.map(i => i.str).join(" ").replace(/\\s+/g, " ").trim();
            if (txt) pages.push("[Page " + p + "] " + txt);
          }
          return pages.join("\\n\\n");
        }
        if (ext === "docx") {
          if (!window.mammoth) throw new Error("DOCX reader unavailable offline.");
          const res = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
          return res.value;
        }
        throw new Error("Unsupported file format. Upload PDF, DOCX, TXT, or MD.");
      }

      function makeChunks(text) {
        const paras = text.split(/\\n{2,}/).map(p => p.replace(/\\s+/g, " ").trim()).filter(Boolean);
        const out = [];
        for (const p of paras) {
          const words = p.split(" ");
          if (words.length <= 180) { out.push(p); continue; }
          for (let i = 0; i < words.length; i += 140) {
            const part = words.slice(i, i + 180).join(" ").trim();
            if (part) out.push(part);
          }
        }
        return out;
      }

      function retrievePassages(question) {
        const terms = (question.toLowerCase().match(/[a-z0-9]+/g) || []).filter(t => !STOP_WORDS.has(t));
        const scored = [];
        for (const doc of state.documents) {
          doc.chunks.forEach((chunk, idx) => {
            const lc = chunk.toLowerCase();
            let score = 0;
            for (const t of terms) {
              if (lc.includes(t)) score += 1.2;
            }
            if (score > 0) scored.push({ doc: doc.name, label: "Passage " + (idx + 1), text: chunk, score });
          });
        }
        if (scored.length) return scored.sort((a, b) => b.score - a.score).slice(0, 5);
        const fallback = [];
        for (const doc of state.documents) {
          doc.chunks.slice(0, 3).forEach((chunk, idx) => {
            fallback.push({ doc: doc.name, label: "Passage " + (idx + 1), text: chunk, score: 0.1 });
          });
        }
        return fallback.slice(0, 5);
      }

      function answerFromDocuments(question) {
        if (!state.documents.length) {
          throw new Error("Upload at least one PDF, DOCX, TXT, or MD document in the sidebar first.");
        }
        const hits = retrievePassages(question);
        return {
          modeLabel: "Document Q&A",
          sections: hits.map(h => ({
            heading: h.doc + " — " + h.label,
            paragraphs: [h.text],
            bullets: []
          })),
          sources: []
        };
      }

      function downloadImageAsPng(item) {
        const safeName = (item.title || "lumina-image").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 42) || "image";
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          try {
            const c = document.createElement("canvas");
            c.width = img.naturalWidth || 1024;
            c.height = img.naturalHeight || 768;
            const ctx = c.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.drawImage(img, 0, 0);
            const a = document.createElement("a");
            a.href = c.toDataURL("image/png");
            a.download = safeName + ".png";
            a.click();
          } catch {
            const a = document.createElement("a");
            a.href = item.url;
            a.download = safeName + ".jpg";
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.click();
          }
        };
        img.onerror = () => {
          const a = document.createElement("a");
          a.href = item.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.click();
        };
        img.src = item.url;
      }

      function openLightbox(item) {
        state.lightboxItem = item;
        el.lbTitle.textContent = item.title || "Visual Image";
        el.lbSub.textContent = (item.kind === "photo" ? "Photograph" : "Custom Artwork") + (item.attribution ? " · " + item.attribution : "");
        el.lbImg.src = item.url;
        el.lbImg.alt = item.title || "Visual image";
        el.lightbox.classList.add("open");
      }

      function closeLightbox() {
        el.lightbox.classList.remove("open");
        state.lightboxItem = null;
      }

      function renderMessage(msg) {
        if (msg.role === "user") {
          const row = document.createElement("div");
          row.className = "msg-row-user";
          const box = document.createElement("div");
          box.className = "msg-user";
          const txt = document.createElement("div");
          txt.textContent = msg.text;
          const time = document.createElement("div");
          time.className = "msg-time tabular";
          time.textContent = formatTime(msg.timestamp);
          box.append(txt, time);
          row.appendChild(box);
          return row;
        }

        const card = document.createElement("article");
        card.className = "msg-assistant" + (msg.error ? " error" : "");

        const meta = document.createElement("div");
        meta.className = "msg-meta";
        const metaLeft = document.createElement("div");
        metaLeft.className = "msg-meta-left";

        const brandSpan = document.createElement("span");
        brandSpan.className = "msg-meta-brand";
        brandSpan.textContent = "Lumina Q&A";
        metaLeft.appendChild(brandSpan);

        if (msg.modeLabel) {
          const sep = document.createElement("span");
          sep.textContent = "·";
          const lbl = document.createElement("span");
          lbl.textContent = msg.modeLabel;
          metaLeft.append(sep, lbl);
        }

        const sep2 = document.createElement("span");
        sep2.textContent = "·";
        const tSpan = document.createElement("span");
        tSpan.className = "tabular";
        tSpan.textContent = formatTime(msg.timestamp);
        metaLeft.append(sep2, tSpan);

        meta.appendChild(metaLeft);

        if (!msg.error) {
          const copyBtn = document.createElement("button");
          copyBtn.className = "copy-btn";
          copyBtn.type = "button";
          copyBtn.textContent = "Copy";
          copyBtn.addEventListener("click", () => {
            const plain = (msg.sections || []).map(s => s.heading + "\\n" + (s.paragraphs || []).join("\\n") + "\\n" + (s.bullets || []).join("\\n")).join("\\n\\n") || msg.text || "";
            navigator.clipboard?.writeText(plain).then(() => {
              copyBtn.textContent = "Copied";
              setTimeout(() => { copyBtn.textContent = "Copy"; }, 1600);
            }).catch(() => {});
          });
          meta.appendChild(copyBtn);
        }
        card.appendChild(meta);

        // Key-Value details grid
        if (msg.kv && msg.kv.length) {
          const grid = document.createElement("div");
          grid.className = "kv-grid";
          msg.kv.forEach(item => {
            const cell = document.createElement("div");
            cell.className = "kv-item";
            const k = document.createElement("strong");
            k.textContent = item.k;
            const v = document.createElement("span");
            v.textContent = item.v;
            cell.append(k, v);
            grid.appendChild(cell);
          });
          card.appendChild(grid);
        }

        // Direct Visual Images (rendered directly, NEVER raw text links)
        if (msg.images && msg.images.length) {
          const grid = document.createElement("div");
          grid.className = "image-grid";
          msg.images.forEach(imgItem => {
            const fig = document.createElement("figure");
            fig.className = "img-card";
            const frame = document.createElement("div");
            frame.className = "img-frame";
            const img = document.createElement("img");
            img.src = imgItem.url;
            img.alt = imgItem.title || "Visual image";
            img.referrerPolicy = "no-referrer";
            img.onerror = () => {
              img.src = createCanvasArtworkDataUrl(imgItem.title || "Visual", imgItem.title || "Visual");
            };
            frame.appendChild(img);

            const cap = document.createElement("figcaption");
            cap.className = "img-caption";
            const info = document.createElement("div");
            info.className = "truncate";
            const title = document.createElement("div");
            title.className = "img-title truncate";
            title.textContent = imgItem.title || "Image";
            const sub = document.createElement("div");
            sub.className = "img-sub";
            sub.textContent = (imgItem.kind === "photo" ? "Photograph" : "Custom Artwork") + (imgItem.attribution ? " · " + imgItem.attribution : "");
            info.append(title, sub);

            const actions = document.createElement("div");
            actions.className = "img-actions";
            const expBtn = document.createElement("button");
            expBtn.className = "btn-outline";
            expBtn.type = "button";
            expBtn.textContent = "Expand";
            expBtn.addEventListener("click", () => openLightbox(imgItem));
            const dlBtn = document.createElement("button");
            dlBtn.className = "btn-primary";
            dlBtn.type = "button";
            dlBtn.textContent = "Download PNG";
            dlBtn.addEventListener("click", () => downloadImageAsPng(imgItem));
            actions.append(expBtn, dlBtn);

            cap.append(info, actions);
            fig.append(frame, cap);
            grid.appendChild(fig);
          });
          card.appendChild(grid);
        }

        // Structured answer body
        const body = document.createElement("div");
        body.className = "answer-body";
        if (msg.sections && msg.sections.length) {
          msg.sections.forEach(sec => {
            if (sec.heading) {
              const h = document.createElement("h3");
              h.textContent = sec.heading;
              body.appendChild(h);
            }
            (sec.paragraphs || []).forEach(pText => {
              const p = document.createElement("p");
              p.textContent = pText;
              body.appendChild(p);
            });
            if (sec.bullets && sec.bullets.length) {
              const ul = document.createElement("ul");
              sec.bullets.forEach(b => {
                const li = document.createElement("li");
                li.textContent = b;
                ul.appendChild(li);
              });
              body.appendChild(ul);
            }
          });
        } else if (msg.text) {
          const p = document.createElement("p");
          p.style.whiteSpace = "pre-wrap";
          p.textContent = msg.text;
          body.appendChild(p);
        }
        card.appendChild(body);

        // Verified sources
        if (msg.sources && msg.sources.length) {
          const wrap = document.createElement("div");
          wrap.className = "sources-wrap";
          const st = document.createElement("div");
          st.className = "sources-title";
          st.textContent = "Verified Sources";
          const sGrid = document.createElement("div");
          sGrid.className = "sources-grid";
          msg.sources.forEach(s => {
            if (!isSafeHttpUrl(s.url)) return;
            const a = document.createElement("a");
            a.className = "source-link";
            a.href = s.url;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            const label = document.createElement("span");
            label.className = "truncate";
            label.textContent = s.title || s.url;
            const arrow = document.createElement("span");
            arrow.textContent = "↗";
            a.append(label, arrow);
            sGrid.appendChild(a);
          });
          wrap.append(st, sGrid);
          card.appendChild(wrap);
        }

        return card;
      }

      function renderAll() {
        const meta = MODE_META[state.mode];
        el.crumbMode.textContent = meta.crumb;
        el.pageHeading.textContent = meta.heading;
        el.pageSubtitle.textContent = meta.subtitle;
        el.questionInput.placeholder = meta.placeholder;
        el.sendBtn.textContent = meta.btn;
        el.footerHint.textContent = meta.hint;
        el.urlRow.classList.toggle("visible", state.mode === "url");
        el.styleBar.hidden = state.mode !== "image";

        Array.from(el.modeList.querySelectorAll(".mode-btn")).forEach(btn => {
          btn.classList.toggle("active", btn.dataset.mode === state.mode);
        });

        const passagesTotal = state.documents.reduce((s, d) => s + d.chunks.length, 0);
        el.docCount.textContent = String(state.documents.length);
        el.docCountSide.textContent = String(state.documents.length);
        el.passageCount.textContent = String(passagesTotal);
        el.clearDocsBtn.hidden = state.documents.length === 0;

        // Render files list
        el.fileList.replaceChildren();
        state.documents.forEach(doc => {
          const chip = document.createElement("div");
          chip.className = "file-chip";
          const name = document.createElement("span");
          name.className = "truncate";
          name.textContent = doc.name;
          name.title = doc.name;
          const size = document.createElement("span");
          size.className = "mono tabular";
          size.style.fontSize = "11px";
          size.style.color = "var(--muted)";
          size.textContent = formatSize(doc.size);
          const rm = document.createElement("button");
          rm.className = "icon-btn";
          rm.type = "button";
          rm.textContent = "×";
          rm.addEventListener("click", () => {
            state.documents = state.documents.filter(d => d.id !== doc.id);
            renderAll();
          });
          chip.append(name, size, rm);
          el.fileList.appendChild(chip);
        });

        // Render history list
        el.historyList.replaceChildren();
        state.threads.forEach(thread => {
          const row = document.createElement("div");
          row.className = "history-item" + (thread.id === state.activeThreadId ? " active" : "");
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "truncate";
          btn.style.border = "0";
          btn.style.background = "transparent";
          btn.style.textAlign = "left";
          btn.style.font = "inherit";
          btn.style.color = "inherit";
          btn.style.cursor = "pointer";
          btn.textContent = thread.title;
          btn.addEventListener("click", () => {
            state.activeThreadId = thread.id;
            closeDrawer();
            renderAll();
          });
          row.appendChild(btn);
          if (state.threads.length > 1) {
            const del = document.createElement("button");
            del.className = "icon-btn";
            del.type = "button";
            del.textContent = "×";
            del.addEventListener("click", () => {
              state.threads = state.threads.filter(t => t.id !== thread.id);
              if (state.activeThreadId === thread.id) state.activeThreadId = state.threads[0].id;
              saveThreads();
              renderAll();
            });
            row.appendChild(del);
          }
          el.historyList.appendChild(row);
        });

        // Render stream
        const thread = getActiveThread();
        el.clearChatBtn.hidden = thread.messages.length === 0;
        el.stream.replaceChildren();

        if (thread.messages.length === 0) {
          const empty = document.createElement("div");
          empty.className = "empty-card";
          const h2 = document.createElement("h2");
          h2.textContent = state.mode === "documents" && !state.documents.length
            ? "Upload a document to begin"
            : "Quick starters";
          const p = document.createElement("p");
          p.textContent = state.mode === "documents" && !state.documents.length
            ? "Add PDF, DOCX, TXT, or MD files on the left, or switch to Live Q&A for instant web answers."
            : "Click any example below or type your own question, URL, or image request.";
          const grid = document.createElement("div");
          grid.className = "starters";
          meta.starters.forEach(item => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "starter-btn";
            const lbl = document.createElement("span");
            lbl.textContent = item.label;
            const arr = document.createElement("span");
            arr.className = "starter-arrow";
            arr.textContent = "→";
            b.append(lbl, arr);
            b.addEventListener("click", () => {
              if (item.url) {
                el.urlInput.value = item.url;
                el.questionInput.value = item.prompt || "";
                handleSubmit();
              } else {
                el.questionInput.value = item.prompt;
                handleSubmit();
              }
            });
            grid.appendChild(b);
          });
          empty.append(h2, p, grid);
          el.stream.appendChild(empty);
        } else {
          thread.messages.forEach(m => el.stream.appendChild(renderMessage(m)));
        }

        if (state.busy) {
          const loading = document.createElement("div");
          loading.className = "loading-row";
          loading.textContent = state.mode === "url"
            ? "Inspecting URL and collecting complete details..."
            : state.mode === "image"
              ? "Preparing your visual image directly..."
              : "Fetching live accurate details...";
          el.stream.appendChild(loading);
        }
      }

      async function handleSubmit() {
        if (state.busy) return;
        const thread = getActiveThread();
        const q = el.questionInput.value.trim();
        const urlVal = el.urlInput.value.trim();

        if (state.mode === "url") {
          if (!urlVal) return;
          const userText = q ? urlVal + "\\nFocus: " + q : "Analyze URL: " + urlVal;
          if (!thread.messages.length) thread.title = urlVal.slice(0, 44);
          thread.messages.push({ role: "user", text: userText, timestamp: Date.now() });
          el.urlInput.value = "";
          el.questionInput.value = "";
          state.busy = true;
          renderAll();

          try {
            const apiData = await tryLocalApi("/api/analyze-url", { url: urlVal, focusQuestion: q });
            if (apiData && apiData.answer) {
              thread.messages.push({
                role: "assistant",
                text: apiData.answer,
                sources: apiData.sources || [],
                modeLabel: apiData.modeLabel || "Full URL Analysis",
                timestamp: Date.now()
              });
            } else {
              const res = await analyzeUrlLive(urlVal, q);
              thread.messages.push({ role: "assistant", ...res, timestamp: Date.now() });
            }
          } catch (err) {
            thread.messages.push({
              role: "assistant",
              error: true,
              text: err.message || "Could not analyze this URL.",
              modeLabel: "URL Inspector",
              timestamp: Date.now()
            });
          } finally {
            state.busy = false;
            saveThreads();
            renderAll();
            window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
          }
          return;
        }

        if (!q) return;
        if (!thread.messages.length) thread.title = q.slice(0, 44);
        thread.messages.push({ role: "user", text: q, timestamp: Date.now() });
        el.questionInput.value = "";
        state.busy = true;
        renderAll();

        try {
          if (state.mode === "documents") {
            const docRes = answerFromDocuments(q);
            thread.messages.push({ role: "assistant", ...docRes, timestamp: Date.now() });
          } else if (state.mode === "image" || (state.mode === "smart" && looksLikeImageRequest(q))) {
            const apiImg = await tryLocalApi("/api/image", { prompt: q, stylePreference: state.imageStyle });
            if (apiImg && apiImg.images?.length) {
              thread.messages.push({
                role: "assistant",
                images: apiImg.images.map(i => ({ url: i.dataUrl, title: i.title, kind: i.kind, attribution: i.attribution })),
                text: apiImg.answer || "",
                modeLabel: apiImg.modeLabel || "Direct Visual Image",
                timestamp: Date.now()
              });
            } else {
              const imgRes = await fetchDirectVisualImages(q, state.imageStyle);
              thread.messages.push({ role: "assistant", ...imgRes, timestamp: Date.now() });
            }
          } else {
            const inlineUrls = extractUrls(q);
            if (inlineUrls.length > 0) {
              const urlRes = await analyzeUrlLive(inlineUrls[0], q.replace(inlineUrls[0], "").trim());
              thread.messages.push({ role: "assistant", ...urlRes, timestamp: Date.now() });
            } else if (state.documents.length > 0 && /\\b(document|file|pdf|docx|uploaded|my file|this file)\\b/i.test(q)) {
              const docRes = answerFromDocuments(q);
              thread.messages.push({ role: "assistant", ...docRes, timestamp: Date.now() });
            } else {
              const apiAsk = await tryLocalApi("/api/ask", { question: q, mode: "smart" });
              if (apiAsk && (apiAsk.answer || apiAsk.images?.length)) {
                thread.messages.push({
                  role: "assistant",
                  text: apiAsk.answer || "",
                  images: (apiAsk.images || []).map(i => ({ url: i.dataUrl, title: i.title, kind: i.kind, attribution: i.attribution })),
                  sources: apiAsk.sources || [],
                  modeLabel: apiAsk.modeLabel || "Live Web Search",
                  timestamp: Date.now()
                });
              } else {
                const liveRes = await answerLiveQuestion(q);
                thread.messages.push({ role: "assistant", ...liveRes, timestamp: Date.now() });
              }
            }
          }
        } catch (err) {
          thread.messages.push({
            role: "assistant",
            error: true,
            text: err.message || "Could not complete request. Check your internet connection and try again.",
            modeLabel: "Notice",
            timestamp: Date.now()
          });
        } finally {
          state.busy = false;
          saveThreads();
          renderAll();
          window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
        }
      }

      async function addFiles(files) {
        if (!files.length) return;
        el.uploadTitle.textContent = "Indexing files...";
        el.uploadNotice.replaceChildren();
        const errors = [];
        let added = 0;

        for (const f of files) {
          if (state.documents.some(d => d.name === f.name && d.size === f.size)) continue;
          try {
            const text = await extractFileText(f);
            if (!text.trim()) throw new Error("No readable text found.");
            state.documents.push({ id: createId("doc"), name: f.name, size: f.size, chunks: makeChunks(text) });
            added++;
          } catch (err) {
            errors.push(f.name + ": " + (err.message || "Failed to read."));
          }
        }

        el.uploadTitle.textContent = "Upload documents";
        if (errors.length || added) {
          const note = document.createElement("div");
          note.className = "upload-notice" + (errors.length ? " error" : "");
          note.textContent = errors.length ? errors.join(" ") : added + " document(s) indexed and ready.";
          el.uploadNotice.appendChild(note);
        }
        renderAll();
      }

      function openDrawer() {
        el.sidebar.classList.add("open");
        el.drawerBackdrop.classList.add("open");
      }

      function closeDrawer() {
        el.sidebar.classList.remove("open");
        el.drawerBackdrop.classList.remove("open");
      }

      // Events
      el.menuToggle.addEventListener("click", openDrawer);
      el.mobileClose.addEventListener("click", closeDrawer);
      el.drawerBackdrop.addEventListener("click", closeDrawer);

      el.modeList.addEventListener("click", (e) => {
        const btn = e.target.closest(".mode-btn");
        if (!btn) return;
        state.mode = btn.dataset.mode;
        closeDrawer();
        renderAll();
      });

      el.styleSegment.addEventListener("click", (e) => {
        const btn = e.target.closest(".seg-btn");
        if (!btn) return;
        state.imageStyle = btn.dataset.style;
        Array.from(el.styleSegment.querySelectorAll(".seg-btn")).forEach(b =>
          b.classList.toggle("active", b.dataset.style === state.imageStyle)
        );
      });

      el.newChatBtn.addEventListener("click", () => {
        const t = createThread();
        state.threads.unshift(t);
        state.activeThreadId = t.id;
        saveThreads();
        closeDrawer();
        renderAll();
      });

      el.clearChatBtn.addEventListener("click", () => {
        const t = getActiveThread();
        t.messages = [];
        t.title = "New conversation";
        saveThreads();
        renderAll();
      });

      el.clearDocsBtn.addEventListener("click", () => {
        state.documents = [];
        el.uploadNotice.replaceChildren();
        renderAll();
      });

      el.fileInput.addEventListener("change", (e) => {
        addFiles(Array.from(e.target.files || []));
        e.target.value = "";
      });

      el.uploadZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        el.uploadZone.classList.add("drag");
      });

      el.uploadZone.addEventListener("dragleave", () => el.uploadZone.classList.remove("drag"));
      el.uploadZone.addEventListener("drop", (e) => {
        e.preventDefault();
        el.uploadZone.classList.remove("drag");
        addFiles(Array.from(e.dataTransfer.files || []));
      });

      el.composerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        handleSubmit();
      });

      el.questionInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          handleSubmit();
        }
      });

      el.lbClose.addEventListener("click", closeLightbox);
      el.lightbox.addEventListener("click", (e) => { if (e.target === el.lightbox) closeLightbox(); });
      el.lbDownload.addEventListener("click", () => { if (state.lightboxItem) downloadImageAsPng(state.lightboxItem); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

      renderAll();
    })();
  </script>
</body>
</html>`;
}
