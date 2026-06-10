/* ===================================
   메인 앱 로직
   위스키 카드뉴스 자동 생성기
   =================================== */

/* ───────── 상태 ───────── */
let currentSlide = 0;
let currentData = null;
let barSettings = {
  name: 'THE WHISKY BAR',
  tagline: '무한리필 위스키바',
  seriesTitle: '삼미미의 데일리 위스키',
  hashtags: '#위스키바 #무한리필 #오늘의위스키 #whiskybar',
};

/* ───────── DOM 요소 ───────── */
const els = {
  whiskeyNameInput: () => document.getElementById('whiskeyNameInput'),
  btnGenerate:       () => document.getElementById('btnGenerate'),
  btnRefresh:        () => document.getElementById('btnRefresh'),
  btnSettings:       () => document.getElementById('btnSettings'),
  settingsModal:     () => document.getElementById('settingsModal'),
  modalClose:        () => document.getElementById('modalClose'),
  saveSettings:      () => document.getElementById('saveSettings'),
  apiKeyInput:       () => document.getElementById('apiKeyInput'),
  barNameInput:      () => document.getElementById('barNameInput'),
  barTaglineInput:   () => document.getElementById('barTaglineInput'),
  barSeriesTitleInput: () => document.getElementById('barSeriesTitleInput'),
  barHashtagInput:   () => document.getElementById('barHashtagInput'),
  errorAlert:        () => document.getElementById('errorAlert'),
  infoAlert:         () => document.getElementById('infoAlert'),
  editSection:       () => document.getElementById('editSection'),
  emptyState:        () => document.getElementById('emptyState'),
  slideNav:          () => document.getElementById('slideNav'),
  cardPreviewWrapper:() => document.getElementById('cardPreviewWrapper'),
  previewActions:    () => document.getElementById('previewActions'),
  cardsContainer:    () => document.getElementById('cardsContainer'),
  slideIndicator:    () => document.getElementById('slideIndicator'),
  prevSlide:         () => document.getElementById('prevSlide'),
  nextSlide:         () => document.getElementById('nextSlide'),
  btnDownloadAll:    () => document.getElementById('btnDownloadAll'),
  btnDownloadSingle: () => document.getElementById('btnDownloadSingle'),
  offscreenRender:   () => document.getElementById('offscreenRender'),
  // 편집 폼
  fldName:    () => document.getElementById('fldName'),
  fldCountry: () => document.getElementById('fldCountry'),
  fldType:    () => document.getElementById('fldType'),
  fldAbv:     () => document.getElementById('fldAbv'),
  fldOrigin:  () => document.getElementById('fldOrigin'),
  fldFlavor:  () => document.getElementById('fldFlavor'),
  fldFeature: () => document.getElementById('fldFeature'),
  fldServe:   () => document.getElementById('fldServe'),
  fldEmoji:   () => document.getElementById('fldEmoji'),
  fldImageFile: () => document.getElementById('fldImageFile'),
  fldImageUrl: () => document.getElementById('fldImageUrl'),
  fileDropZone: () => document.getElementById('fileDropZone'),
  btnAiGenerate: () => document.getElementById('btnAiGenerate'),
  imagePreviewArea: () => document.getElementById('imagePreviewArea'),
  imagePreviewImg: () => document.getElementById('imagePreviewImg'),
  btnClearImage: () => document.getElementById('btnClearImage'),
};

/* ───────── 초기화 ───────── */
function init() {
  loadSettings();
  bindEvents();
}

/* ───────── 이벤트 바인딩 ───────── */
function bindEvents() {
  // 생성 버튼
  els.btnGenerate().addEventListener('click', handleGenerate);
  els.whiskeyNameInput().addEventListener('keydown', e => {
    if (e.key === 'Enter') handleGenerate();
  });

  // 재생성 버튼
  els.btnRefresh().addEventListener('click', handleGenerate);

  // 퀵 태그
  document.querySelectorAll('.quick-tag').forEach(btn => {
    btn.addEventListener('click', () => {
      els.whiskeyNameInput().value = btn.dataset.name;
      handleGenerate();
    });
  });

  // 설정 모달
  els.btnSettings().addEventListener('click', openSettings);
  els.modalClose().addEventListener('click', closeSettings);
  els.settingsModal().addEventListener('click', e => {
    if (e.target === els.settingsModal()) closeSettings();
  });
  els.saveSettings().addEventListener('click', saveSettings);

  // 슬라이드 탭
  document.querySelectorAll('.slide-tab').forEach(tab => {
    tab.addEventListener('click', () => goToSlide(parseInt(tab.dataset.slide)));
  });

  // 슬라이드 이전/다음
  els.prevSlide().addEventListener('click', () => goToSlide(currentSlide - 1));
  els.nextSlide().addEventListener('click', () => goToSlide(currentSlide + 1));

  // 키보드 좌우 화살표
  document.addEventListener('keydown', e => {
    if (currentData && !e.target.matches('input, textarea')) {
      if (e.key === 'ArrowLeft') goToSlide(currentSlide - 1);
      if (e.key === 'ArrowRight') goToSlide(currentSlide + 1);
    }
  });

  // 편집 폼 — 실시간 카드 업데이트
  ['fldName','fldCountry','fldType','fldAbv','fldOrigin','fldFlavor','fldFeature','fldServe','fldEmoji'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', debounce(updateCardFromForm, 300));
  });

  // 이미지 모드 선택기 이벤트 바인딩
  document.querySelectorAll('.image-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => switchImageMode(btn.dataset.mode));
  });

  // 드래그 앤 드롭 업로드 이벤트
  const dropZone = els.fileDropZone();
  dropZone.addEventListener('click', () => els.fldImageFile().click());
  dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    dropZone.classList.add('dragover');
  });
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
  });
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  });

  els.fldImageFile().addEventListener('change', e => {
    if (e.target.files.length) {
      handleImageFile(e.target.files[0]);
    }
  });

  // AI 생성 버튼
  els.btnAiGenerate().addEventListener('click', handleAiImageGenerate);

  // URL 입력 디바운스
  els.fldImageUrl().addEventListener('input', debounce(() => {
    const url = els.fldImageUrl().value.trim();
    updateImageUrlState(url);
  }, 300));

  // 이미지 삭제 버튼
  els.btnClearImage().addEventListener('click', clearImageState);

  // 다운로드
  els.btnDownloadSingle().addEventListener('click', () => downloadCard(currentSlide));
  els.btnDownloadAll().addEventListener('click', downloadAllCards);
}

/* ───────── 이미지 처리 헬퍼 함수 ───────── */
function switchImageMode(mode, triggerUpdate = true) {
  document.querySelectorAll('.image-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  document.getElementById('panelUpload').style.display = mode === 'upload' ? 'block' : 'none';
  document.getElementById('panelAi').style.display = mode === 'ai' ? 'block' : 'none';
  document.getElementById('panelUrl').style.display = mode === 'url' ? 'block' : 'none';

  if (currentData) {
    currentData.imageMode = mode;
    
    // 미리보기 이미지 싱크 맞추기
    if (mode === 'emoji') {
      els.imagePreviewArea().style.display = 'none';
    } else if (currentData.imageUrl) {
      els.imagePreviewImg().src = currentData.imageUrl;
      els.imagePreviewArea().style.display = 'flex';
      if (mode === 'url') {
        els.fldImageUrl().value = currentData.imageUrl;
      }
    } else {
      els.imagePreviewArea().style.display = 'none';
    }

    if (triggerUpdate) {
      updateCardFromForm();
    }
  }
}

function handleImageFile(file) {
  if (!file) return;
  
  if (!file.type.startsWith('image/')) {
    showError('이미지 파일만 업로드할 수 있습니다.');
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    showError('10MB 이하의 이미지 파일만 업로드할 수 있습니다.');
    return;
  }

  hideError();
  const reader = new FileReader();
  reader.onload = e => {
    const dataUrl = e.target.result;
    if (currentData) {
      currentData.imageUrl = dataUrl;
      els.imagePreviewImg().src = dataUrl;
      els.imagePreviewArea().style.display = 'flex';
      updateCardFromForm();
    }
  };
  reader.onerror = () => {
    showError('파일을 읽는 도중 오류가 발생했습니다.');
  };
  reader.readAsDataURL(file);
}

async function handleAiImageGenerate() {
  if (!currentData) return;
  const name = els.fldName().value.trim() || currentData.nameEn || currentData.name || '';
  if (!name) {
    showError('위스키 이름이 명확하지 않습니다. 이름을 먼저 입력해주세요.');
    return;
  }

  const apiKey = localStorage.getItem('wck_api_key');
  if (!apiKey) {
    showError('API 키가 설정되어 있지 않습니다. 우측 상단의 "API 설정"에서 키를 입력해주세요.');
    return;
  }

  setAiLoading(true);
  hideError();

  try {
    const base64Image = await API.generateWhiskeyImage(name, apiKey);
    currentData.imageUrl = base64Image;
    els.imagePreviewImg().src = base64Image;
    els.imagePreviewArea().style.display = 'flex';
    updateCardFromForm();
  } catch (err) {
    showError(err.message || 'AI 이미지 생성에 실패했습니다.');
  } finally {
    setAiLoading(false);
  }
}

function setAiLoading(on) {
  const btn = els.btnAiGenerate();
  btn.disabled = on;
  btn.querySelector('.ai-btn-text').style.display = on ? 'none' : 'block';
  btn.querySelector('.ai-btn-loading').style.display = on ? 'inline-flex' : 'none';
}

function updateImageUrlState(url) {
  if (currentData) {
    currentData.imageUrl = url;
    if (url) {
      els.imagePreviewImg().src = url;
      els.imagePreviewArea().style.display = 'flex';
    } else {
      els.imagePreviewImg().src = '';
      els.imagePreviewArea().style.display = 'none';
    }
    updateCardFromForm();
  }
}

function clearImageState() {
  if (currentData) {
    currentData.imageUrl = '';
    els.imagePreviewImg().src = '';
    els.imagePreviewArea().style.display = 'none';
    els.fldImageUrl().value = '';
    els.fldImageFile().value = '';
    updateCardFromForm();
  }
}

/* ───────── 위스키 정보 생성 ───────── */
async function handleGenerate() {
  const name = els.whiskeyNameInput().value.trim();
  if (!name) {
    showError('위스키 이름을 입력해주세요.');
    els.whiskeyNameInput().focus();
    return;
  }

  hideError();
  setLoading(true);

  try {
    const apiKey = localStorage.getItem('wck_api_key');
    let data;

    if (apiKey) {
      data = await API.fetchWhiskeyInfo(name, apiKey);
      showInfo(null);
    } else {
      data = API.getDemoData(name);
      showInfo('⚠️ API 키가 없어 데모 데이터를 표시합니다. 우측 상단 "API 설정"에서 OpenAI API 키를 입력하면 실제 위스키 정보가 자동으로 생성됩니다.');
    }

    data.imageMode = 'emoji';
    data.imageUrl = '';

    currentData = data;
    populateForm(data);
    showEditSection();
    showCardPreview();      // 먼저 visible로 만들어야 clientWidth가 0이 아님
    renderCards(data);      // 그다음 카드 렌더링 & 스케일 계산

  } catch (err) {
    showError(err.message || '오류가 발생했습니다. 다시 시도해주세요.');
  } finally {
    setLoading(false);
  }
}

/* ───────── 폼 채우기 ───────── */
function populateForm(data) {
  els.fldName().value    = data.name || '';
  els.fldCountry().value = [data.country, data.region].filter(Boolean).join(' / ');
  els.fldType().value    = data.type || '';
  els.fldAbv().value     = data.abv || '';
  els.fldOrigin().value  = data.origin || '';
  els.fldFlavor().value  = data.flavor || '';
  els.fldFeature().value = data.feature || '';
  els.fldServe().value   = data.serve || '';
  els.fldEmoji().value   = data.emoji || '🥃';

  // 이미지 상태 동기화
  const mode = data.imageMode || 'emoji';
  switchImageMode(mode, false); // false = 카드 실시간 업데이트 방지 (이후에 renderCards가 직접 그림)

  if (data.imageUrl) {
    els.imagePreviewImg().src = data.imageUrl;
    els.imagePreviewArea().style.display = 'flex';
    if (mode === 'url') {
      els.fldImageUrl().value = data.imageUrl;
    }
  } else {
    els.imagePreviewImg().src = '';
    els.imagePreviewArea().style.display = 'none';
    els.fldImageUrl().value = '';
    els.fldImageFile().value = '';
  }
}

/* ───────── 폼에서 currentData 업데이트 ───────── */
function updateCardFromForm() {
  if (!currentData) return;
  const countryParts = els.fldCountry().value.split('/').map(s => s.trim());
  currentData = {
    ...currentData,
    name:    els.fldName().value,
    nameEn:  currentData.nameEn || els.fldName().value,
    nameKo:  currentData.nameKo || els.fldName().value,
    country: countryParts[0] || '',
    region:  countryParts[1] || '',
    type:    els.fldType().value,
    abv:     els.fldAbv().value,
    origin:  els.fldOrigin().value,
    flavor:  els.fldFlavor().value,
    feature: els.fldFeature().value,
    serve:   els.fldServe().value,
    emoji:   els.fldEmoji().value,
  };
  renderCards(currentData);
}

/* ───────── 카드 렌더링 ───────── */
function renderCards(data) {
  const container = els.cardsContainer();
  container.innerHTML = '';

  const cards = [
    buildCardCover(data),
    buildCardInfo(data),
    buildCardFlavor(data),
    buildCardServe(data),
    buildCardOutro(data),
  ];

  cards.forEach((html, i) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'card-news' + (i === currentSlide ? ' active' : '');
    wrapper.innerHTML = html;
    container.appendChild(wrapper);
  });

  // 미리보기 프레임에 맞게 스케일 적용
  applyPreviewScale();
}

/* ───────── 미리보기 스케일 계산 ───────── */
function applyPreviewScale() {
  requestAnimationFrame(() => {
    const frame = document.querySelector('.card-preview-frame');
    if (!frame) return;
    const frameW = frame.clientWidth;
    if (!frameW) return; // 아직 hidden이면 스킵
    const scale = frameW / 1080;
    const container = els.cardsContainer();
    container.style.width  = '1080px';
    container.style.height = '1080px';
    container.style.transformOrigin = 'top left';
    container.style.transform = `scale(${scale})`;
    frame.style.height = (1080 * scale) + 'px';
  });
}

// 창 크기 변경 시 재계산
window.addEventListener('resize', () => {
  if (currentData) applyPreviewScale();
});

/* ───────── 슬라이드 1: 커버 ───────── */
function buildCardCover(d) {
  const nameEn = d.nameEn || d.name || '';
  const nameKo = d.nameKo && d.nameKo !== nameEn ? d.nameKo : '';
  const country = [d.country, d.region].filter(Boolean).join(' · ');
  const emoji = d.emoji || '🥃';
  const emojiMain = emoji.match(/\p{Emoji}/gu)?.[0] || '🥃';

  return `
    <div class="card-cover card-bg-dark" style="position:relative;width:100%;height:100%;">
      <div class="cover-glow-top"></div>
      <div class="cover-glow-bottom"></div>
      <div class="card-border-frame"></div>

      <!-- 상단 브랜드 로고 -->
      <div class="cover-header-logo">
        <img src="logo.png" class="cover-header-logo-img" alt="Logo" onerror="this.style.display='none';" />
      </div>

      <!-- 시리즈 배지 -->
      <div class="series-badge">
        <div class="series-line"></div>
        <span class="series-text">${escHtml(barSettings.seriesTitle || '오늘의 위스키')}</span>
        <div class="series-line right"></div>
      </div>

      <!-- 이미지 뒤에 백라이트 네온 효과 (이미지 모드일 때만 렌더링) -->
      ${d.imageUrl && d.imageMode !== 'emoji' ? `<div class="cover-image-glow"></div>` : ''}

      <!-- 중앙 이모지/이미지 -->
      ${d.imageUrl && d.imageMode !== 'emoji' ? `
        <div class="whiskey-image-container ${d.imageMode === 'ai' || d.imageMode === 'url' ? 'has-frame' : ''}">
          <img src="${d.imageUrl}" class="whiskey-image" alt="${escHtml(nameEn)}" />
        </div>
      ` : `
        <div class="whiskey-emoji">${emojiMain}</div>
      `}

      <!-- 하단 콘텐츠 -->
      <div class="cover-content">
        <div class="whiskey-name-en">${escHtml(nameEn)}</div>
        ${nameKo ? `<div class="whiskey-name-ko">${escHtml(nameKo)}</div>` : ''}
        <div class="divider-gold"></div>
        <div class="cover-meta">
          <span>${escHtml(d.country || '')}</span>
          ${d.type ? `<span class="cover-meta-sep">·</span><span>${escHtml(d.type)}</span>` : ''}
          ${d.abv ? `<span class="cover-meta-sep">·</span><span>${escHtml(d.abv)}</span>` : ''}
        </div>
      </div>

      <!-- 바 브랜드 -->
      <div class="bar-brand">
        <img src="logo.png" class="cover-logo" alt="Logo" onerror="this.style.display='none';" />
        <span>${escHtml(barSettings.name)}</span>
      </div>
    </div>
  `;
}

/* ───────── 슬라이드 2: 기본 정보 ───────── */
function buildCardInfo(d) {
  const nameEn = d.nameEn || d.name || '';
  const country = d.country || '';
  const region  = d.region  || '';

  return `
    <div class="card-info card-bg-amber" style="position:relative;width:100%;height:100%;">
      <div class="card-border-frame"></div>

      <div class="slide-header">
        <div class="slide-num">02 · BASIC INFO</div>
        <div class="slide-category">기본 정보</div>
        <div class="slide-name">${escHtml(nameEn)}</div>
      </div>

      <div class="info-grid">
        <div class="info-item">
          <div class="info-item-icon">🌍</div>
          <div class="info-item-label">국가 · 지역</div>
          <div class="info-item-value">${escHtml(country)}</div>
          ${region ? `<div class="info-item-sub">${escHtml(region)}</div>` : ''}
        </div>
        <div class="info-item">
          <div class="info-item-icon">🏷️</div>
          <div class="info-item-label">종류</div>
          <div class="info-item-value value-type">${escHtml(d.type || '')}</div>
        </div>
        <div class="info-item" style="grid-column: span 2;">
          <div class="info-item-icon">🔥</div>
          <div class="info-item-label">알코올 도수</div>
          <div class="info-item-value value-abv">${escHtml(d.abv || '')}</div>
        </div>
      </div>

      <div class="origin-section">
        <div class="origin-label">📖 유래</div>
        <div class="origin-text">${escHtml(d.origin || '')}</div>
      </div>
    </div>
  `;
}

/* ───────── 슬라이드 3: 맛과 향 & 특징 ───────── */
function buildCardFlavor(d) {
  const nameEn = d.nameEn || d.name || '';
  const emoji = d.emoji || '🥃';
  const emojiArr = emoji.match(/\p{Emoji}/gu) || ['🥃'];

  return `
    <div class="card-flavor card-bg-rich" style="position:relative;width:100%;height:100%;">
      <div class="card-border-frame"></div>

      <div class="slide-header">
        <div class="slide-num">03 · TASTING NOTES</div>
        <div class="slide-category">맛과 향</div>
        <div class="slide-name">${escHtml(nameEn)}</div>
      </div>

      <div class="flavor-content">
        <div class="flavor-block">
          <div class="flavor-block-header">
            <span class="flavor-icon">${emojiArr[0] || '👃'}</span>
            <span class="flavor-block-title">맛과 향 · Tasting Notes</span>
          </div>
          <div class="flavor-block-text">${escHtml(d.flavor || '')}</div>
        </div>

        <div class="flavor-divider"></div>

        <div class="feature-block">
          <div class="feature-label">⭐ 이 위스키의 특징</div>
          <div class="feature-text">${escHtml(d.feature || '')}</div>
        </div>
      </div>
    </div>
  `;
}

/* ───────── 슬라이드 4: 바에서 즐기는 방법 ───────── */
function buildCardServe(d) {
  const nameEn = d.nameEn || d.name || '';
  const serveItems = d.serveItems || [
    { icon: '🥃', title: '니트 / 스트레이트', desc: d.serve || '' },
    { icon: '🧊', title: '온더락', desc: '얼음 위에 부어 천천히 즐기세요.' },
    { icon: '💧', title: '하이볼', desc: '소다수와 함께 가볍게 즐기세요.' },
  ];

  return `
    <div class="card-serve card-bg-dark" style="position:relative;width:100%;height:100%;">
      <div class="card-border-frame"></div>

      <div class="slide-header">
        <div class="slide-num">04 · HOW TO ENJOY</div>
        <div class="slide-category">바에서<br/>즐기는 방법</div>
        <div class="slide-name">${escHtml(nameEn)}</div>
      </div>

      <div class="serve-content">
        <div class="serve-methods">
          ${serveItems.map(item => `
            <div class="serve-method">
              <div class="serve-method-icon">${item.icon || '🥃'}</div>
              <div class="serve-method-content">
                <div class="serve-method-title">${escHtml(item.title || '')}</div>
                <div class="serve-method-desc">${escHtml(item.desc || '')}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

/* ───────── 슬라이드 5: 아웃트로 ───────── */
function buildCardOutro(d) {
  const nameEn = d.nameEn || d.name || '';

  return `
    <div class="card-outro card-bg-amber" style="position:relative;width:100%;height:100%;">
      <div class="card-border-frame"></div>
      <div class="outro-glow"></div>

      <div class="outro-content">
        <div class="outro-logo-container">
          <img src="logo.png" class="outro-logo" alt="Logo" onerror="this.style.display='none';" />
        </div>
        <div class="outro-whiskey-name">${escHtml(nameEn)}</div>
        <div class="outro-main">오늘의<br/>위스키</div>
        <div class="outro-sub">Today's Whisky</div>
        <div class="outro-divider"></div>
        <div class="outro-bar-name">${escHtml(barSettings.name)}</div>
        <div class="outro-bar-tagline">${escHtml(barSettings.tagline)}</div>
        <div class="outro-hashtags">${escHtml(barSettings.hashtags)}</div>
      </div>

      <div class="outro-cta">
        <span>🥃</span>
        <span class="outro-cta-text">팔로우하고 매일 새로운 위스키를 만나세요</span>
      </div>
    </div>
  `;
}

/* ───────── 슬라이드 이동 ───────── */
function goToSlide(index) {
  const total = 5;
  if (index < 0 || index >= total) return;

  const cards = els.cardsContainer().querySelectorAll('.card-news');
  if (!cards.length) return;

  cards[currentSlide]?.classList.remove('active');
  document.querySelectorAll('.slide-tab').forEach(t => t.classList.remove('active'));

  currentSlide = index;

  cards[currentSlide]?.classList.add('active');
  document.getElementById(`tab${currentSlide}`)?.classList.add('active');
  els.slideIndicator().textContent = `${currentSlide + 1} / ${total}`;
}

/* ───────── 다운로드 ───────── */
async function downloadCard(slideIndex) {
  if (!currentData) return;

  const btn = els.btnDownloadSingle();
  btn.textContent = '처리 중...';
  btn.disabled = true;

  try {
    const canvas = await renderCardToCanvas(slideIndex, currentData);
    triggerDownload(canvas, getCardFileName(slideIndex));
  } catch (err) {
    showError('다운로드 중 오류가 발생했습니다: ' + err.message);
  } finally {
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> 이 카드 PNG 저장';
    btn.disabled = false;
  }
}

async function downloadAllCards() {
  if (!currentData) return;

  const btn = els.btnDownloadAll();
  const orig = btn.innerHTML;
  btn.textContent = '생성 중...';
  btn.disabled = true;

  try {
    const zip = new JSZip();

    for (let i = 0; i < 5; i++) {
      const canvas = await renderCardToCanvas(i, currentData);
      const blob = await canvasToBlob(canvas);
      zip.file(getCardFileName(i), blob);
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    const safeName = (currentData.nameEn || '위스키').replace(/[^a-zA-Z0-9가-힣_\s]/g, '').trim().replace(/\s+/g, '_');
    a.href = url;
    a.download = `${safeName}_카드뉴스.zip`;
    a.click();
    URL.revokeObjectURL(url);

  } catch (err) {
    showError('ZIP 생성 중 오류가 발생했습니다: ' + err.message);
  } finally {
    btn.innerHTML = orig;
    btn.disabled = false;
  }
}

/* ───────── 카드 → Canvas 렌더링 ───────── */
async function renderCardToCanvas(slideIndex, data) {
  const offscreen = els.offscreenRender();
  offscreen.innerHTML = '';

  // 1080×1080 원본 크기로 렌더링
  const cardDiv = document.createElement('div');
  cardDiv.className = 'card-news active';
  cardDiv.style.cssText = 'position:relative;width:1080px;height:1080px;opacity:1;pointer-events:none;';

  const builders = [buildCardCover, buildCardInfo, buildCardFlavor, buildCardServe, buildCardOutro];
  cardDiv.innerHTML = builders[slideIndex](data);

  // 배경색을 해당 카드 타입에 맞게 설정
  const bgColors = ['#100c04', '#0e0a04', '#0d0a04', '#0d0903', '#0d0a04'];
  cardDiv.style.backgroundColor = bgColors[slideIndex];

  offscreen.appendChild(cardDiv);

  // html2canvas 설정
  const canvas = await html2canvas(cardDiv, {
    width: 1080,
    height: 1080,
    scale: 1,
    useCORS: true,
    allowTaint: true,
    backgroundColor: bgColors[slideIndex],
    logging: false,
    imageTimeout: 0,
  });

  offscreen.innerHTML = '';
  return canvas;
}

function canvasToBlob(canvas) {
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

function triggerDownload(canvas, filename) {
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
}

function getCardFileName(i) {
  const labels = ['01_커버', '02_기본정보', '03_맛과향', '04_즐기는법', '05_아웃트로'];
  const safeName = (currentData?.nameEn || '위스키').replace(/[^a-zA-Z0-9가-힣_\s]/g, '').trim().replace(/\s+/g, '_');
  return `${safeName}_${labels[i]}.png`;
}

function loadSettings() {
  const saved = localStorage.getItem('wck_bar_settings');
  if (saved) {
    try { barSettings = { ...barSettings, ...JSON.parse(saved) }; }
    catch {}
  }
  const apiKey = localStorage.getItem('wck_api_key');
  if (apiKey) els.apiKeyInput().value = apiKey;
  els.barNameInput().value        = barSettings.name;
  els.barTaglineInput().value     = barSettings.tagline;
  els.barSeriesTitleInput().value = barSettings.seriesTitle || '삼미미의 데일리 위스키';
  els.barHashtagInput().value     = barSettings.hashtags;
}

function saveSettings() {
  const apiKey = els.apiKeyInput().value.trim();
  if (apiKey) localStorage.setItem('wck_api_key', apiKey);
  else localStorage.removeItem('wck_api_key');

  barSettings = {
    name:        els.barNameInput().value.trim()        || 'THE WHISKY BAR',
    tagline:     els.barTaglineInput().value.trim()     || '무한리필 위스키바',
    seriesTitle: els.barSeriesTitleInput().value.trim() || '삼미미의 데일리 위스키',
    hashtags:    els.barHashtagInput().value.trim()     || '#위스키바 #무한리필 #오늘의위스키',
  };
  localStorage.setItem('wck_bar_settings', JSON.stringify(barSettings));

  closeSettings();

  // 카드가 있으면 재렌더링
  if (currentData) {
    populateForm(currentData);
    renderCards(currentData);
  }

  showInfo('✅ 설정이 저장되었습니다.');
  setTimeout(() => showInfo(null), 2500);
}

function openSettings() {
  loadSettings();
  els.settingsModal().classList.add('active');
}

function closeSettings() {
  els.settingsModal().classList.remove('active');
}

/* ───────── UI 상태 제어 ───────── */
function setLoading(on) {
  const btn = els.btnGenerate();
  btn.disabled = on;
  btn.querySelector('.btn-text').style.display  = on ? 'none' : '';
  btn.querySelector('.btn-loading').style.display = on ? 'flex' : 'none';
}

function showError(msg) {
  const el = els.errorAlert();
  el.textContent = '⚠️ ' + msg;
  el.style.display = 'block';
}

function hideError() {
  els.errorAlert().style.display = 'none';
}

function showInfo(msg) {
  const el = els.infoAlert();
  if (!msg) { el.style.display = 'none'; return; }
  el.textContent = msg;
  el.style.display = 'block';
}

function showEditSection() {
  els.editSection().style.display = 'block';
}

function showCardPreview() {
  els.emptyState().style.display   = 'none';
  els.slideNav().style.display     = 'flex';
  els.cardPreviewWrapper().style.display = 'flex';
  els.previewActions().style.display    = 'flex';
  currentSlide = 0;
  goToSlide(0);
}

/* ───────── 유틸 ───────── */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

/* ───────── 시작 ───────── */
document.addEventListener('DOMContentLoaded', init);
