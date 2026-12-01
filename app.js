(function () {
  "use strict";

  const STORAGE_KEY = "pen_campaign_studio_v1";

  // ---------------------------------------------------------------------------
  // State Initialization & Persistence
  // ---------------------------------------------------------------------------

  function buildInitialDrafts() {
    const drafts = {};
    window.AUDIENCES.forEach((aud) => {
      drafts[aud.id] = {
        id: aud.id,
        audienceId: aud.id,
        label: aud.fullName,
        shortLabel: aud.shortName,
        icon: aud.icon,
        isCopy: false,
        senderName: window.COMPANY_CONFIG.defaultSenderName,
        subject: aud.defaultSubject,
        body: aud.defaultBody,
        factsChecked: false,
        unsubscribeOverride: null,
        status: "Draft",
        scheduledFor: "",
        savedAt: "Sample loaded"
      };
    });
    return drafts;
  }

  function loadState() {
    const fallback = {
      companyName: window.COMPANY_CONFIG.companyName,
      motto: window.COMPANY_CONFIG.motto,
      selectedHomeAudienceId: window.AUDIENCES[0].id,
      activeDraftId: window.AUDIENCES[0].id,
      drafts: buildInitialDrafts(),
      copiesOrder: [],
      toneIndex: 0
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        drafts: {
          ...fallback.drafts,
          ...(parsed.drafts || {})
        },
        copiesOrder: Array.isArray(parsed.copiesOrder) ? parsed.copiesOrder : []
      };
    } catch (_err) {
      return fallback;
    }
  }

  let state = loadState();
  let pendingAiSuggestion = null;
  let lastAiAction = { type: "warmer", customPrompt: "", variant: 0 };

  function saveStateToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage errors in restricted environments
    }
  }

  // ---------------------------------------------------------------------------
  // DOM References
  // ---------------------------------------------------------------------------

  const els = {
    pageHome: document.getElementById("page-home"),
    pageEmail: document.getElementById("page-email"),
    navHomeBtn: document.getElementById("nav-home-btn"),
    navEmailBtn: document.getElementById("nav-email-btn"),
    navBrandBtn: document.getElementById("nav-brand-btn"),
    backToHomeBtn: document.getElementById("back-to-home-btn"),
    startWritingBtn: document.getElementById("start-writing-btn"),

    topbarCompanyName: document.getElementById("topbar-company-name"),
    heroCompanyText: document.getElementById("hero-company-text"),
    heroMottoText: document.getElementById("hero-motto-text"),
    homeAudienceGrid: document.getElementById("home-audience-grid"),
    selectedAudienceHint: document.getElementById("selected-audience-hint"),

    sidebarAudienceList: document.getElementById("sidebar-audience-list"),
    copiesSection: document.getElementById("copies-section"),
    sidebarCopiesList: document.getElementById("sidebar-copies-list"),

    activeAudiencePill: document.getElementById("active-audience-pill"),
    editorAudienceIcon: document.getElementById("editor-audience-icon"),
    editorAudienceName: document.getElementById("editor-audience-name"),
    draftStatusBadge: document.getElementById("draft-status-badge"),
    saveTimestamp: document.getElementById("save-timestamp"),

    senderNameInput: document.getElementById("sender-name-input"),
    audienceRecipientsDisplay: document.getElementById("audience-recipients-display"),
    subjectInput: document.getElementById("subject-input"),
    bodyTextarea: document.getElementById("body-textarea"),
    wordCountDisplay: document.getElementById("word-count-display"),
    resetSampleBtn: document.getElementById("reset-sample-btn"),

    checklistProgress: document.getElementById("checklist-progress"),
    checkRowUnsubscribe: document.getElementById("check-row-unsubscribe"),
    checkUnsubscribe: document.getElementById("check-unsubscribe"),
    insertUnsubBtn: document.getElementById("insert-unsub-btn"),
    checkRowFacts: document.getElementById("check-row-facts"),
    checkFacts: document.getElementById("check-facts"),
    placeholderWarning: document.getElementById("placeholder-warning"),
    checkRowSender: document.getElementById("check-row-sender"),
    checkSender: document.getElementById("check-sender"),

    btnPreview: document.getElementById("btn-preview"),
    btnTestEmail: document.getElementById("btn-test-email"),
    btnSaveDraft: document.getElementById("btn-save-draft"),
    btnDuplicate: document.getElementById("btn-duplicate"),
    btnSchedule: document.getElementById("btn-schedule"),
    btnSendAudience: document.getElementById("btn-send-audience"),

    aiPromptInput: document.getElementById("ai-prompt-input"),
    aiAskBtn: document.getElementById("ai-ask-btn"),
    aiSuggestionBox: document.getElementById("ai-suggestion-box"),
    aiSuggestionLabel: document.getElementById("ai-suggestion-label"),
    aiDiscardBtn: document.getElementById("ai-discard-btn"),
    aiSubjectsList: document.getElementById("ai-subjects-list"),
    aiRewritePreview: document.getElementById("ai-rewrite-preview"),
    aiSuggestedText: document.getElementById("ai-suggested-text"),
    aiApplyBtn: document.getElementById("ai-apply-btn"),
    aiTryAnotherBtn: document.getElementById("ai-try-another-btn"),

    // Modals
    modalPreview: document.getElementById("modal-preview"),
    previewAudienceLabel: document.getElementById("preview-audience-label"),
    toggleDesktopBtn: document.getElementById("toggle-desktop-btn"),
    toggleMobileBtn: document.getElementById("toggle-mobile-btn"),
    emailDeviceFrame: document.getElementById("email-device-frame"),
    previewFrom: document.getElementById("preview-from"),
    previewTo: document.getElementById("preview-to"),
    previewSubject: document.getElementById("preview-subject"),
    previewSheetCompany: document.getElementById("preview-sheet-company"),
    previewSheetMotto: document.getElementById("preview-sheet-motto"),
    previewBody: document.getElementById("preview-body"),

    modalTest: document.getElementById("modal-test"),
    testEmailInput: document.getElementById("test-email-input"),
    confirmTestSendBtn: document.getElementById("confirm-test-send-btn"),

    modalSendConfirm: document.getElementById("modal-send-confirm"),
    confirmChecklistAlert: document.getElementById("confirm-checklist-alert"),
    confirmSubjectPreview: document.getElementById("confirm-subject-preview"),
    confirmAudienceName: document.getElementById("confirm-audience-name"),
    confirmRecipientCount: document.getElementById("confirm-recipient-count"),
    confirmAudienceSendBtn: document.getElementById("confirm-audience-send-btn"),

    modalSchedule: document.getElementById("modal-schedule"),
    scheduleAudienceName: document.getElementById("schedule-audience-name"),
    scheduleDateInput: document.getElementById("schedule-date-input"),
    scheduleTimeInput: document.getElementById("schedule-time-input"),
    confirmScheduleBtn: document.getElementById("confirm-schedule-btn"),

    modalBrand: document.getElementById("modal-brand"),
    openBrandModalBtn: document.getElementById("open-brand-modal-btn"),
    brandNameInput: document.getElementById("brand-name-input"),
    brandMottoInput: document.getElementById("brand-motto-input"),
    saveBrandBtn: document.getElementById("save-brand-btn"),

    toastContainer: document.getElementById("toast-container")
  };

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  function getAudienceMeta(audienceId) {
    return window.AUDIENCES.find((a) => a.id === audienceId) || window.AUDIENCES[0];
  }

  function getActiveDraft() {
    return state.drafts[state.activeDraftId] || state.drafts[window.AUDIENCES[0].id];
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTimeNow() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function showToast(message, type) {
    const toast = document.createElement("div");
    toast.className = "toast" + (type === "success" ? " success" : "");
    toast.textContent = message;
    els.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3800);
  }

  function applyBrandText(text) {
    return String(text || "")
      .replace(/\[Your Pen Company Name\]/g, state.companyName)
      .replace(/"Four Colours\. One Promise: Quality\."/g, `"${state.motto}"`);
  }

  function renderBrandUI() {
    els.topbarCompanyName.textContent = state.companyName;
    els.heroCompanyText.textContent = state.companyName;
    els.heroMottoText.textContent = `"${state.motto}"`;
    els.previewSheetCompany.textContent = state.companyName;
    els.previewSheetMotto.textContent = `"${state.motto}"`;
  }

  // ---------------------------------------------------------------------------
  // Navigation Between Page 1 (Home) and Page 2 (Email Studio)
  // ---------------------------------------------------------------------------

  function navigateTo(pageName, audienceIdToOpen) {
    if (audienceIdToOpen && state.drafts[audienceIdToOpen]) {
      state.activeDraftId = audienceIdToOpen;
    }

    const isHome = pageName === "home";
    els.pageHome.hidden = !isHome;
    els.pageEmail.hidden = isHome;

    els.navHomeBtn.classList.toggle("active", isHome);
    els.navEmailBtn.classList.toggle("active", !isHome);

    if (!isHome) {
      renderEmailStudio();
    } else {
      renderHomeAudienceCards();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------------------------------------------------------------------------
  // PAGE 1: Home / Welcome Rendering
  // ---------------------------------------------------------------------------

  function renderHomeAudienceCards() {
    els.homeAudienceGrid.innerHTML = "";

    window.AUDIENCES.forEach((aud) => {
      const isSelected = state.selectedHomeAudienceId === aud.id;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "audience-card" + (isSelected ? " selected" : "");
      card.setAttribute("role", "listitem");

      card.innerHTML = `
        <span class="audience-card-icon" style="background:${aud.accentBg}; border-color:${aud.accentBorder};">
          ${aud.icon}
        </span>
        <div class="audience-card-title">${escapeHtml(aud.shortName)}</div>
        <p class="audience-card-desc">${escapeHtml(aud.description)}</p>
        <div class="audience-card-foot">
          <span>${isSelected ? "Selected ✓" : "Select group"}</span>
          <span class="open-now-link" data-open-id="${aud.id}">Open →</span>
        </div>
      `;

      card.addEventListener("click", (event) => {
        const openTrigger = event.target.closest("[data-open-id]");
        state.selectedHomeAudienceId = aud.id;
        saveStateToStorage();

        if (openTrigger) {
          navigateTo("email", aud.id);
        } else {
          renderHomeAudienceCards();
        }
      });

      card.addEventListener("dblclick", () => {
        state.selectedHomeAudienceId = aud.id;
        navigateTo("email", aud.id);
      });

      els.homeAudienceGrid.appendChild(card);
    });

    const selectedAud = getAudienceMeta(state.selectedHomeAudienceId);
    els.selectedAudienceHint.innerHTML = `Selected: <strong>${escapeHtml(selectedAud.shortName)}</strong> — ready with a sample draft`;
  }

  // ---------------------------------------------------------------------------
  // PAGE 2: Email Studio Rendering
  // ---------------------------------------------------------------------------

  function renderSidebar() {
    els.sidebarAudienceList.innerHTML = "";

    window.AUDIENCES.forEach((aud) => {
      const draft = state.drafts[aud.id];
      const isActive = state.activeDraftId === aud.id;

      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "audience-nav-btn" + (isActive ? " active" : "");
      btn.innerHTML = `
        <span class="audience-nav-icon" style="background:${aud.accentBg};">
          ${aud.icon}
        </span>
        <span class="audience-nav-text">
          <span class="audience-nav-name">${escapeHtml(aud.shortName)}</span>
          <span class="audience-nav-status">${escapeHtml(draft.status)}</span>
        </span>
      `;
      btn.addEventListener("click", () => {
        state.activeDraftId = aud.id;
        dismissAiSuggestion();
        saveStateToStorage();
        renderEmailStudio();
      });

      li.appendChild(btn);
      els.sidebarAudienceList.appendChild(li);
    });

    // Duplicated drafts section
    const validCopies = state.copiesOrder.filter((id) => Boolean(state.drafts[id]));
    els.copiesSection.hidden = validCopies.length === 0;
    els.sidebarCopiesList.innerHTML = "";

    validCopies.forEach((copyId) => {
      const draft = state.drafts[copyId];
      const aud = getAudienceMeta(draft.audienceId);
      const isActive = state.activeDraftId === copyId;

      const li = document.createElement("li");
      li.className = "copy-row";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "audience-nav-btn" + (isActive ? " active" : "");
      btn.innerHTML = `
        <span class="audience-nav-icon" style="background:${aud.accentBg};">
          📄
        </span>
        <span class="audience-nav-text">
          <span class="audience-nav-name">${escapeHtml(draft.shortLabel)}</span>
          <span class="audience-nav-status">${escapeHtml(draft.status)}</span>
        </span>
      `;
      btn.addEventListener("click", () => {
        state.activeDraftId = copyId;
        dismissAiSuggestion();
        saveStateToStorage();
        renderEmailStudio();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "copy-delete-btn";
      delBtn.title = "Delete duplicated draft";
      delBtn.setAttribute("aria-label", `Delete ${draft.shortLabel}`);
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        delete state.drafts[copyId];
        state.copiesOrder = state.copiesOrder.filter((id) => id !== copyId);
        if (state.activeDraftId === copyId) {
          state.activeDraftId = draft.audienceId;
        }
        saveStateToStorage();
        renderEmailStudio();
        showToast("Duplicated draft removed.");
      });

      li.appendChild(btn);
      li.appendChild(delBtn);
      els.sidebarCopiesList.appendChild(li);
    });
  }

  function renderChecklist() {
    const draft = getActiveDraft();
    const bodyText = draft.body || "";

    const hasUnsubLink = /unsubscribe/i.test(bodyText);
    const unsubDone = draft.unsubscribeOverride !== null ? draft.unsubscribeOverride : hasUnsubLink;
    const factsDone = Boolean(draft.factsChecked);
    const senderDone = Boolean((draft.senderName || "").trim());

    els.checkUnsubscribe.checked = unsubDone;
    els.checkRowUnsubscribe.classList.toggle("checked", unsubDone);
    els.insertUnsubBtn.hidden = hasUnsubLink;

    els.checkFacts.checked = factsDone;
    els.checkRowFacts.classList.toggle("checked", factsDone);
    const resolvedText = applyBrandText(draft.subject + "\n" + bodyText + "\n" + draft.senderName);
    const hasPlaceholders = /\[[^\]]+\]/.test(resolvedText);
    els.placeholderWarning.hidden = !hasPlaceholders;

    els.checkSender.checked = senderDone;
    els.checkRowSender.classList.toggle("checked", senderDone);

    const count = [unsubDone, factsDone, senderDone].filter(Boolean).length;
    els.checklistProgress.textContent = `${count}/3`;
    els.checklistProgress.classList.toggle("all-done", count === 3);

    return { unsubDone, factsDone, senderDone, allDone: count === 3 };
  }

  function updateWordCount() {
    const text = (els.bodyTextarea.value || "").trim();
    const words = text ? text.split(/\s+/).length : 0;
    els.wordCountDisplay.textContent = `${words} word${words === 1 ? "" : "s"}`;
  }

  function renderEmailStudio() {
    renderSidebar();

    const draft = getActiveDraft();
    const aud = getAudienceMeta(draft.audienceId);

    els.editorAudienceIcon.textContent = draft.isCopy ? "📄" : aud.icon;
    els.editorAudienceName.textContent = draft.isCopy ? `${draft.shortLabel} — ${aud.fullName}` : aud.fullName;
    els.activeAudiencePill.style.background = aud.accentBg;
    els.activeAudiencePill.style.color = aud.accentText;

    els.draftStatusBadge.textContent = draft.status;
    els.draftStatusBadge.className = "status-badge";
    if (draft.status.startsWith("Sent")) {
      els.draftStatusBadge.classList.add("sent");
    } else if (draft.status.startsWith("Scheduled")) {
      els.draftStatusBadge.classList.add("scheduled");
    }

    els.saveTimestamp.textContent = draft.savedAt;
    els.senderNameInput.value = draft.senderName;
    els.audienceRecipientsDisplay.value = `${aud.mockRecipientCount} recipients (mock)`;
    els.subjectInput.value = draft.subject;
    els.bodyTextarea.value = draft.body;

    updateWordCount();
    renderChecklist();
  }

  // ---------------------------------------------------------------------------
  // AI Assist Engine (Honest, Approachable Mock Rewrites)
  // ---------------------------------------------------------------------------

  function dismissAiSuggestion() {
    pendingAiSuggestion = null;
    els.aiSuggestionBox.hidden = true;
    els.aiSubjectsList.hidden = true;
    els.aiRewritePreview.hidden = true;
  }

  function splitGreetingBodyClosing(text) {
    const lines = String(text || "").split("\n");
    const greeting = lines[0] || "Hello [Name],";
    const rest = lines.slice(1).join("\n").trim();
    return { greeting, rest };
  }

  function generateAiRewrite(actionType, customPrompt, variant) {
    const draft = getActiveDraft();
    const aud = getAudienceMeta(draft.audienceId);
    const currentBody = (els.bodyTextarea.value || "").trim();

    // Subject line suggestions
    if (actionType === "subjects") {
      const subjectSets = {
        students: [
          "Ready for school? Reliable pens in blue, green, red & black",
          "Simple, dependable pens for busy school weeks [offer]",
          "Four classic colours, one honest promise — meet our pens"
        ],
        college: [
          "Blue, green, red & black — colour-code your semester notes",
          "Reliable everyday pens for lectures, labs, and study sessions",
          "A note from a growing pen maker (+ [student offer])"
        ],
        staff: [
          "Pens you can count on for marking, planning, and desk work",
          "Four essential colours for your classroom or office drawer",
          "Quality over anything: a small hello from [Your Pen Company Name]"
        ],
        everyday: [
          "A warm hello & four simple pen colours for everyday writing",
          "Pens made with care for lists, notes, and letters",
          "2+ years making pens — try our blue, green, red & black set"
        ],
        wholesale: [
          "Wholesale inquiry: Ball point pens in 4 essential colours",
          "Introducing [Your Pen Company Name] — honest pens for your shelves",
          "Blue, green, red & black ball point pens for [Store Name]"
        ]
      };
      return {
        mode: "subjects",
        label: `Subject line ideas for ${aud.shortName}`,
        subjects: subjectSets[aud.id] || subjectSets.everyday
      };
    }

    // Rewrite body variants
    const promptLower = (customPrompt || "").toLowerCase();
    let effectiveAction = actionType;

    if (actionType === "custom") {
      if (/short|brief|concise|trim|cut/.test(promptLower)) {
        effectiveAction = "shorten";
      } else if (/warm|friend|welcom|kind|soft|personal/.test(promptLower)) {
        effectiveAction = "warmer";
      } else if (/formal|business|professional|serious/.test(promptLower)) {
        effectiveAction = "formal";
      } else if (/tone|casual|playful|change/.test(promptLower)) {
        effectiveAction = "tone";
      } else {
        effectiveAction = "custom_polish";
      }
    }

    const { greeting, rest } = splitGreetingBodyClosing(currentBody);
    const hasUnsub = /unsubscribe/i.test(currentBody);
    const unsubFooter = hasUnsub
      ? ""
      : "\n\n---\nIf you prefer not to receive future emails: [Unsubscribe link]";

    if (effectiveAction === "shorten") {
      const shortened = [
        greeting,
        "",
        `For the past 2+ years, we have been making reliable ball point pens in four everyday colours — blue, green, red, and black — always putting quality over anything.`,
        "",
        `As a growing company, we keep things simple and honest. If you are looking for pens for ${aud.shortName.toLowerCase()}, take a look at our [pack details] for [price or offer] at [website link].`,
        "",
        `Warmly,`,
        `[Your Name]`,
        state.companyName,
        `"${state.motto}"`,
        hasUnsub ? "\n---\nPrefer to opt out? [Unsubscribe link]" : unsubFooter.trimStart()
      ].join("\n");

      return {
        mode: "body",
        label: "Shorter, easier-to-scan version",
        body: shortened
      };
    }

    if (effectiveAction === "warmer") {
      const warmOpeners = [
        "We hope your week is off to a gentle, happy start!",
        "Thank you so much for taking a quick moment to read this note from us."
      ];
      const opener = warmOpeners[variant % warmOpeners.length];
      let warmed = currentBody
        .replace(/^Dear \[Name\],/m, "Warm hello [Name],")
        .replace(/^Hello \[Buyer \/ Store Owner Name\],/m, "Warm hello [Buyer / Store Owner Name],")
        .replace(/^Best of luck/m, "Sending warm wishes")
        .replace(/^Thank you for your time and consideration,/m, "With warm thanks for your time,");

      if (!warmed.includes(opener)) {
        warmed = `${greeting}\n\n${opener}\n\n${rest}`;
      }

      return {
        mode: "body",
        label: "Warmer, friendlier wording",
        body: warmed + unsubFooter
      };
    }

    if (effectiveAction === "formal") {
      const formalBody = [
        `Dear [Recipient Name],`,
        "",
        `We are pleased to introduce ${state.companyName}. Over the past 2+ years, we have focused on manufacturing dependable ball point pens in four essential colours — blue, green, red, and black — guided by one core principle: quality over anything.`,
        "",
        `As a developing manufacturer, we value clear communication and consistent standards. We would be glad to share details on our [pack options], [pricing], and [order or delivery information] via [website or contact link].`,
        "",
        `Sincerely,`,
        `[Your Name]`,
        state.companyName,
        `"${state.motto}"`,
        "",
        `---`,
        `To opt out of future messages, please use: [Unsubscribe link]`
      ].join("\n");

      return {
        mode: "body",
        label: "More polished & professional tone",
        body: formalBody
      };
    }

    if (effectiveAction === "tone") {
      const tones = [
        {
          name: "Honest & Conversational",
          text: [
            `Hi there [Name],`,
            "",
            `We are a small, growing pen maker — 2+ years in — and we still believe in keeping things simple: make ball point pens that feel good to write with, and put quality over anything.`,
            "",
            `Right now we make four classic colours: blue, green, red, and black. Nothing flashy, just dependable pens ready for your desk, bag, or shelf.`,
            "",
            `If you would like to try a set, our [pack name] is available for [price or offer] at [website link].`,
            "",
            `Thanks for cheering on a growing maker,`,
            `[Your Name] · ${state.companyName}`,
            `"${state.motto}"`,
            "",
            `---`,
            `Need a break from emails? [Unsubscribe link]`
          ].join("\n")
        },
        {
          name: "Crisp & Encouraging",
          text: [
            `Hello [Name],`,
            "",
            `Four colours. One steady promise: quality over anything.`,
            "",
            `For 2+ years, our team at ${state.companyName} has been crafting blue, green, red, and black ball point pens built for everyday reliability.`,
            "",
            `Whether you need a fresh pack for yourself or for others, explore [pack details] at [price or offer] here: [website link].`,
            "",
            `Best wishes,`,
            `[Your Name]`,
            state.companyName,
            "",
            `---`,
            `Unsubscribe anytime: [Unsubscribe link]`
          ].join("\n")
        }
      ];

      const chosen = tones[(state.toneIndex + variant) % tones.length];
      state.toneIndex = (state.toneIndex + 1) % tones.length;
      return {
        mode: "body",
        label: `Tone shift: ${chosen.name}`,
        body: chosen.text
      };
    }

    // Custom prompt fallback that acknowledges the user's request cleanly
    const extraNote = /colour|color|blue|green|red|black/.test(promptLower)
      ? "Our four signature ball point colours — blue, green, red, and black — are each made with the same focus on quality over anything."
      : /thank/.test(promptLower)
      ? "Thank you genuinely for supporting a developing pen maker — every note and order means a lot to our team."
      : "We are proud to be 2+ years into making honest, dependable pens with quality over anything at the heart of what we do.";

    const customBody = `${greeting}\n\n${extraNote}\n\n${rest}${unsubFooter}`;
    return {
      mode: "body",
      label: `Suggested rewrite for: "${customPrompt}"`,
      body: customBody
    };
  }

  function showAiSuggestion(actionType, customPrompt, variant = 0) {
    lastAiAction = { type: actionType, customPrompt, variant };
    const result = generateAiRewrite(actionType, customPrompt, variant);
    pendingAiSuggestion = result;

    els.aiSuggestionLabel.textContent = result.label;
    els.aiSuggestionBox.hidden = false;

    if (result.mode === "subjects") {
      els.aiRewritePreview.hidden = true;
      els.aiSubjectsList.hidden = false;
      els.aiSubjectsList.innerHTML = "";

      result.subjects.forEach((subj) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "subject-option-btn";
        btn.innerHTML = `
          <span>${escapeHtml(applyBrandText(subj))}</span>
          <span class="subject-option-use">Use subject →</span>
        `;
        btn.addEventListener("click", () => {
          const draft = getActiveDraft();
          draft.subject = applyBrandText(subj);
          els.subjectInput.value = draft.subject;
          saveStateToStorage();
          showToast("Subject line updated!", "success");
        });
        els.aiSubjectsList.appendChild(btn);
      });
    } else {
      els.aiSubjectsList.hidden = true;
      els.aiRewritePreview.hidden = false;
      els.aiSuggestedText.textContent = result.body;
    }
  }

  // ---------------------------------------------------------------------------
  // Modals & Action Handlers
  // ---------------------------------------------------------------------------

  function openModal(modalEl) {
    modalEl.hidden = false;
  }

  function closeModal(modalEl) {
    modalEl.hidden = true;
  }

  function formatBodyForPreview(text) {
    const applied = applyBrandText(text);
    const blocks = applied.split(/\n{2,}/);

    return blocks
      .map((block) => {
        const trimmed = block.trim();
        if (!trimmed) return "";
        if (trimmed === "---") return "<hr />";

        let html = escapeHtml(trimmed)
          .replace(/^---\n?/m, "<hr />")
          .replace(/\n/g, "<br />")
          .replace(/\[([^\]]+)\]/g, '<span class="placeholder-pill">[$1]</span>');

        return `<p>${html}</p>`;
      })
      .join("");
  }

  function openPreviewModal() {
    const draft = getActiveDraft();
    const aud = getAudienceMeta(draft.audienceId);

    els.previewAudienceLabel.textContent = aud.fullName;
    els.previewFrom.textContent = applyBrandText(draft.senderName || "[Sender Name]");
    els.previewTo.textContent = `${aud.fullName} (${aud.mockRecipientCount} recipients)`;
    els.previewSubject.textContent = applyBrandText(draft.subject || "(No subject)");
    els.previewSheetCompany.textContent = state.companyName;
    els.previewSheetMotto.textContent = `"${state.motto}"`;
    els.previewBody.innerHTML = formatBodyForPreview(draft.body);

    openModal(els.modalPreview);
  }

  function setPreviewDevice(mode) {
    const isMobile = mode === "mobile";
    els.emailDeviceFrame.classList.toggle("mobile", isMobile);
    els.emailDeviceFrame.classList.toggle("desktop", !isMobile);
    els.toggleMobileBtn.classList.toggle("active", isMobile);
    els.toggleDesktopBtn.classList.toggle("active", !isMobile);
  }

  function handleSaveDraft() {
    const draft = getActiveDraft();
    draft.savedAt = `Saved at ${formatTimeNow()}`;
    if (draft.status === "Draft" || draft.status.startsWith("Saved")) {
      draft.status = "Saved draft";
    }
    saveStateToStorage();
    renderEmailStudio();
    showToast("Draft saved in this browser.", "success");
  }

  function handleDuplicateDraft() {
    const current = getActiveDraft();
    const aud = getAudienceMeta(current.audienceId);
    const copyId = `copy_${Date.now()}`;
    const copyCount = state.copiesOrder.filter((id) => state.drafts[id]?.audienceId === current.audienceId).length + 1;

    state.drafts[copyId] = {
      ...current,
      id: copyId,
      isCopy: true,
      shortLabel: `${aud.shortName} (Copy ${copyCount})`,
      subject: current.subject ? `${current.subject} (Copy)` : "Untitled Copy",
      status: "Draft",
      scheduledFor: "",
      savedAt: `Duplicated at ${formatTimeNow()}`
    };
    state.copiesOrder.push(copyId);
    state.activeDraftId = copyId;

    saveStateToStorage();
    renderEmailStudio();
    showToast(`Created "${state.drafts[copyId].shortLabel}".`, "success");
  }

  function openSendConfirmModal() {
    const draft = getActiveDraft();
    const aud = getAudienceMeta(draft.audienceId);
    const checks = renderChecklist();

    const missing = [];
    if (!checks.unsubDone) missing.push("unsubscribe link");
    if (!checks.factsDone) missing.push("facts checked");
    if (!checks.senderDone) missing.push("sender name");

    if (missing.length > 0) {
      els.confirmChecklistAlert.hidden = false;
      els.confirmChecklistAlert.innerHTML = `<strong>Quick heads-up:</strong> Your pre-send checklist still has unchecked items (${escapeHtml(missing.join(", "))}). You can still test sending in this prototype, or go back to finish them.`;
    } else {
      els.confirmChecklistAlert.hidden = true;
    }

    els.confirmSubjectPreview.textContent = `"${applyBrandText(draft.subject || "(No subject)")}"`;
    els.confirmAudienceName.textContent = aud.fullName;
    els.confirmRecipientCount.textContent = aud.mockRecipientCount;

    openModal(els.modalSendConfirm);
  }

  function openScheduleModal() {
    const draft = getActiveDraft();
    const aud = getAudienceMeta(draft.audienceId);
    els.scheduleAudienceName.textContent = aud.fullName;

    // Default date to tomorrow
    const tomorrow = new Date(Date.now() + 86400000);
    const isoDate = tomorrow.toISOString().split("T")[0];
    if (!els.scheduleDateInput.value) {
      els.scheduleDateInput.value = isoDate;
    }

    openModal(els.modalSchedule);
  }

  // ---------------------------------------------------------------------------
  // Event Listeners
  // ---------------------------------------------------------------------------

  function bindEvents() {
    // Navigation
    els.navHomeBtn.addEventListener("click", () => navigateTo("home"));
    els.navBrandBtn.addEventListener("click", () => navigateTo("home"));
    els.backToHomeBtn.addEventListener("click", () => navigateTo("home"));
    els.navEmailBtn.addEventListener("click", () => navigateTo("email"));
    els.startWritingBtn.addEventListener("click", () => {
      navigateTo("email", state.selectedHomeAudienceId);
    });

    // Editor inputs
    els.senderNameInput.addEventListener("input", () => {
      const draft = getActiveDraft();
      draft.senderName = els.senderNameInput.value;
      saveStateToStorage();
      renderChecklist();
    });

    els.subjectInput.addEventListener("input", () => {
      const draft = getActiveDraft();
      draft.subject = els.subjectInput.value;
      saveStateToStorage();
      renderChecklist();
    });

    els.bodyTextarea.addEventListener("input", () => {
      const draft = getActiveDraft();
      draft.body = els.bodyTextarea.value;
      draft.unsubscribeOverride = null; // Re-evaluate dynamically from text
      saveStateToStorage();
      updateWordCount();
      renderChecklist();
    });

    els.resetSampleBtn.addEventListener("click", () => {
      const draft = getActiveDraft();
      const aud = getAudienceMeta(draft.audienceId);
      draft.subject = aud.defaultSubject;
      draft.body = aud.defaultBody;
      draft.senderName = window.COMPANY_CONFIG.defaultSenderName;
      draft.factsChecked = false;
      draft.unsubscribeOverride = null;
      draft.status = "Draft";
      draft.savedAt = "Sample restored";
      saveStateToStorage();
      renderEmailStudio();
      showToast("Restored original sample draft.");
    });

    // Checklist controls
    els.checkUnsubscribe.addEventListener("change", () => {
      const draft = getActiveDraft();
      draft.unsubscribeOverride = els.checkUnsubscribe.checked;
      saveStateToStorage();
      renderChecklist();
    });

    els.insertUnsubBtn.addEventListener("click", () => {
      const draft = getActiveDraft();
      const addition = "\n\n---\nIf you prefer not to hear from us: [Unsubscribe link]";
      draft.body = (draft.body || "").trimEnd() + addition;
      draft.unsubscribeOverride = null;
      els.bodyTextarea.value = draft.body;
      saveStateToStorage();
      updateWordCount();
      renderChecklist();
      showToast("Added [Unsubscribe link] to the bottom of your email.", "success");
    });

    els.checkFacts.addEventListener("change", () => {
      const draft = getActiveDraft();
      draft.factsChecked = els.checkFacts.checked;
      saveStateToStorage();
      renderChecklist();
    });

    els.checkSender.addEventListener("change", () => {
      if (!els.senderNameInput.value.trim()) {
        els.checkSender.checked = false;
        els.senderNameInput.focus();
        showToast("Type a sender name above to check this item off.");
      } else {
        els.checkSender.checked = true;
        showToast("Sender name is filled in above.");
      }
    });

    // AI Assist
    document.querySelectorAll("[data-ai-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-ai-action");
        showAiSuggestion(action, "", 0);
      });
    });

    els.aiAskBtn.addEventListener("click", () => {
      const prompt = els.aiPromptInput.value.trim();
      if (!prompt) {
        showToast('Type a request like "make this warmer" or "shorten it".');
        els.aiPromptInput.focus();
        return;
      }
      showAiSuggestion("custom", prompt, 0);
    });

    els.aiPromptInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        els.aiAskBtn.click();
      }
    });

    els.aiDiscardBtn.addEventListener("click", dismissAiSuggestion);

    els.aiTryAnotherBtn.addEventListener("click", () => {
      showAiSuggestion(lastAiAction.type, lastAiAction.customPrompt, lastAiAction.variant + 1);
    });

    els.aiApplyBtn.addEventListener("click", () => {
      if (!pendingAiSuggestion || pendingAiSuggestion.mode !== "body") return;
      const draft = getActiveDraft();
      draft.body = pendingAiSuggestion.body;
      draft.unsubscribeOverride = null;
      els.bodyTextarea.value = draft.body;
      saveStateToStorage();
      updateWordCount();
      renderChecklist();
      dismissAiSuggestion();
      showToast("Applied AI suggestion to your email!", "success");
    });

    // Action buttons
    els.btnPreview.addEventListener("click", openPreviewModal);
    els.toggleDesktopBtn.addEventListener("click", () => setPreviewDevice("desktop"));
    els.toggleMobileBtn.addEventListener("click", () => setPreviewDevice("mobile"));

    els.btnSaveDraft.addEventListener("click", handleSaveDraft);
    els.btnDuplicate.addEventListener("click", handleDuplicateDraft);

    els.btnTestEmail.addEventListener("click", () => {
      els.testEmailInput.value = window.COMPANY_CONFIG.defaultTestEmail;
      openModal(els.modalTest);
    });

    els.confirmTestSendBtn.addEventListener("click", () => {
      const target = els.testEmailInput.value.trim() || window.COMPANY_CONFIG.defaultTestEmail;
      closeModal(els.modalTest);
      showToast(`Mock test email sent to ${target} (no real email sent).`, "success");
    });

    els.btnSendAudience.addEventListener("click", openSendConfirmModal);

    els.confirmAudienceSendBtn.addEventListener("click", () => {
      const draft = getActiveDraft();
      const aud = getAudienceMeta(draft.audienceId);
      draft.status = `Sent (Mock) · ${formatTimeNow()}`;
      draft.savedAt = `Sent at ${formatTimeNow()}`;
      saveStateToStorage();
      closeModal(els.modalSendConfirm);
      renderEmailStudio();
      showToast(`Mock campaign sent to ${aud.shortName}! (Prototype only)`, "success");
    });

    els.btnSchedule.addEventListener("click", openScheduleModal);

    els.confirmScheduleBtn.addEventListener("click", () => {
      const dateVal = els.scheduleDateInput.value;
      const timeVal = els.scheduleTimeInput.value || "09:00";
      if (!dateVal) {
        showToast("Please pick a date first.");
        return;
      }
      const draft = getActiveDraft();
      draft.scheduledFor = `${dateVal} ${timeVal}`;
      draft.status = `Scheduled · ${dateVal} ${timeVal}`;
      draft.savedAt = `Scheduled at ${formatTimeNow()}`;
      saveStateToStorage();
      closeModal(els.modalSchedule);
      renderEmailStudio();
      showToast(`Mock send scheduled for ${dateVal} at ${timeVal}.`, "success");
    });

    // Brand Info Modal
    els.openBrandModalBtn.addEventListener("click", () => {
      els.brandNameInput.value = state.companyName;
      els.brandMottoInput.value = state.motto;
      openModal(els.modalBrand);
    });

    els.saveBrandBtn.addEventListener("click", () => {
      const newName = els.brandNameInput.value.trim() || window.COMPANY_CONFIG.companyName;
      const newMotto = els.brandMottoInput.value.trim() || window.COMPANY_CONFIG.motto;
      state.companyName = newName;
      state.motto = newMotto;
      saveStateToStorage();
      renderBrandUI();
      closeModal(els.modalBrand);
      showToast("Updated company name & motto!", "success");
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modalId = btn.getAttribute("data-close-modal");
        const modal = document.getElementById(modalId);
        if (modal) closeModal(modal);
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          closeModal(backdrop);
        }
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not([hidden])").forEach(closeModal);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------------

  renderBrandUI();
  renderHomeAudienceCards();
  bindEvents();
})();
