# 🥃 위스키 카드뉴스 자동 생성기

> 위스키 이름 하나로 인스타그램 카드뉴스 5장을 자동 생성하는 웹 도구

**[→ 데모 보기](https://jouno7201.github.io/whisky-card-generator)**

---

## 소개

위스키 무한리필바의 **"오늘의 위스키"** 인스타그램 콘텐츠 시리즈를 위한 자동화 도구입니다.  
위스키 이름을 입력하면 **OpenAI GPT**가 정보를 자동 조사하고, **1080×1080 PNG** 카드뉴스 5장을 즉시 생성합니다.

## 스크린샷

| 커버 | 맛과향 | 아웃트로 |
|------|--------|---------|
| ![cover](https://github.com/jouno7201/whisky-card-generator/raw/main/docs/cover.png) | ![flavor](https://github.com/jouno7201/whisky-card-generator/raw/main/docs/flavor.png) | ![outro](https://github.com/jouno7201/whisky-card-generator/raw/main/docs/outro.png) |

---

## 기능

- 🤖 **AI 자동 조사** — 위스키 이름만 입력하면 GPT가 8개 항목을 자동으로 채움
- ✏️ **실시간 편집** — 생성된 정보를 수정하면 카드뉴스에 즉시 반영
- 📱 **5장 카드뉴스** — 커버 / 기본정보 / 맛과향 / 즐기는법 / 아웃트로
- 📥 **PNG 다운로드** — 개별 저장 또는 5장 ZIP 묶음 다운로드
- ⚙️ **바 설정 저장** — 바 이름, 슬로건, 해시태그 로컬스토리지 저장

## 카드뉴스 구성

| # | 슬라이드 | 내용 |
|---|---------|------|
| 1 | **커버** | 위스키 이름, 국가·종류·도수, 바 브랜드 |
| 2 | **기본 정보** | 국가/지역, 종류, 도수, 유래 |
| 3 | **맛과 향** | 테이스팅 노트, 특징 포인트 |
| 4 | **즐기는 방법** | 니트/온더락/하이볼 등 3가지 추천 |
| 5 | **아웃트로** | 바 이름, 해시태그, 팔로우 CTA |

---

## 시작하기

### API 키 없이 (데모 모드)

```bash
git clone https://github.com/jouno7201/whisky-card-generator.git
cd whisky-card-generator
python3 -m http.server 8080
# → http://localhost:8080
```

퀵태그(Glenfiddich 12, 야마자키 12년 등)를 클릭하면 데모 데이터로 바로 미리보기 가능합니다.

### OpenAI API 키 설정

1. 우측 상단 **"API 설정"** 클릭
2. [OpenAI API 키](https://platform.openai.com/api-keys) 입력 (`sk-...`)
3. 바 이름, 슬로건, 해시태그 입력 후 저장

### 카드뉴스 만들기

1. 검색창에 위스키 이름 입력 (한글/영문 모두 가능)
2. **생성하기** 클릭 → AI 자동 조사 (약 3~5초)
3. 정보 확인 및 수정
4. **전체 ZIP 다운로드** → 인스타그램 업로드

---

## 기술 스택

| 구분 | 기술 |
|------|------|
| 구조 | HTML5 |
| 스타일 | Vanilla CSS (다크&골드 테마) |
| 로직 | Vanilla JavaScript |
| 카드 렌더링 | [html2canvas](https://html2canvas.hertzen.com/) |
| ZIP 다운로드 | [JSZip](https://stuk.github.io/jszip/) |
| AI | OpenAI GPT-4o-mini |
| 폰트 | Google Fonts (Playfair Display + Noto Sans KR) |

---

## 파일 구조

```
whisky-card-generator/
├── index.html          # 메인 페이지
├── style.css           # 웹 UI 스타일
├── card-styles.css     # 카드뉴스 전용 스타일 (1080×1080)
├── app.js              # 메인 앱 로직
├── api.js              # OpenAI API 통신
├── 기획.md              # 서비스 기획 문서
└── README.md
```

---

## 출력 사양

- **포맷**: PNG
- **사이즈**: 1080 × 1080px (인스타그램 정사각형)
- **색상 프로파일**: sRGB
- **다운로드**: 개별 PNG 또는 5장 ZIP

---

## 라이선스

MIT License — 자유롭게 수정하여 사용하세요.
