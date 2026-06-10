/* ===================================
   API 통신 모듈
   OpenAI GPT를 이용한 위스키 정보 조사
   =================================== */

const API = {

  /**
   * OpenAI API로 위스키 정보 조사
   * @param {string} whiskeyName - 위스키 이름
   * @param {string} apiKey - OpenAI API 키
   * @returns {Promise<Object>} 위스키 정보 객체
   */
  async fetchWhiskeyInfo(whiskeyName, apiKey) {
    const prompt = `당신은 위스키 전문가입니다. "${whiskeyName}"에 대해 정확하고 흥미로운 정보를 제공해주세요.

다음 JSON 형식으로만 응답해주세요. 절대 다른 텍스트를 추가하지 마세요:

{
  "name": "위스키 공식 이름 (한글 표기 포함, 예: 글렌피딕 12년 / Glenfiddich 12)",
  "nameEn": "영문 이름만 (예: Glenfiddich 12 Year Old)",
  "nameKo": "한글 이름만 (예: 글렌피딕 12년)",
  "country": "국가 (예: 스코틀랜드)",
  "region": "지역 (예: 스페이사이드)",
  "type": "종류 (예: 싱글몰트 스카치 위스키)",
  "abv": "도수 (예: 40%)",
  "origin": "유래와 역사를 2-3문장으로 (한국어, 흥미롭고 인사이트 있게)",
  "flavor": "맛과 향을 구체적으로 2-3문장으로 (한국어, 노즈/팔레트/피니시 포함)",
  "feature": "이 위스키만의 특징과 매력 포인트를 2-3문장으로 (한국어, 왜 유명한지/독특한지)",
  "serve": "바에서 즐기는 방법을 구체적으로 2-3문장으로 (한국어, 니트/온더락/하이볼/칵테일 등 추천)",
  "emoji": "이 위스키를 잘 표현하는 이모지 3개 (예: 🌿🍎🪵)",
  "serveItems": [
    {"icon": "🥃", "title": "니트 / 스트레이트", "desc": "추천 이유와 방법"},
    {"icon": "🧊", "title": "온더락", "desc": "추천 이유와 방법"},
    {"icon": "💧", "title": "하이볼 또는 다른 방법", "desc": "추천 이유와 방법"}
  ]
}

위스키 이름이 정확하지 않거나 알 수 없는 경우에도 최대한 비슷한 위스키 정보를 제공하세요.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: '당신은 세계적인 위스키 전문가입니다. 정확하고 흥미로운 위스키 정보를 JSON 형식으로만 제공합니다.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 1500,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: { message: response.statusText } }));
      const msg = error?.error?.message || response.statusText;

      if (response.status === 401) throw new Error('API 키가 올바르지 않습니다. 설정에서 다시 확인해주세요.');
      if (response.status === 429) throw new Error('API 요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.');
      if (response.status === 402) throw new Error('OpenAI 계정의 크레딧이 부족합니다.');
      throw new Error(`OpenAI API 오류: ${msg}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) throw new Error('AI 응답을 받지 못했습니다. 다시 시도해주세요.');

    try {
      return JSON.parse(content);
    } catch {
      // JSON 파싱 실패 시 텍스트에서 JSON 추출 시도
      const match = content.match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
      throw new Error('AI 응답 형식이 올바르지 않습니다. 다시 시도해주세요.');
    }
  },

  /**
   * OpenAI DALL-E API로 위스키 병 이미지 생성
   * @param {string} whiskeyName - 위스키 이름
   * @param {string} apiKey - OpenAI API 키
   * @returns {Promise<string>} Base64 이미지 데이터 (data:image/png;base64,...)
   */
  async generateWhiskeyImage(whiskeyName, apiKey) {
    const prompt = `A professional studio product photograph of a bottle of ${whiskeyName} whiskey, luxury dark bar background, warm golden and amber backlighting, photorealistic, centered vertical bottle, high-end commercial style, clean composition, 8k resolution.`;

    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'dall-e-2',
        prompt: prompt,
        n: 1,
        size: '512x512',
        response_format: 'b64_json',
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: { message: response.statusText } }));
      const msg = error?.error?.message || response.statusText;
      throw new Error(`DALL-E 이미지 생성 오류: ${msg}`);
    }

    const data = await response.json();
    const b64Data = data.data?.[0]?.b64_json;
    if (!b64Data) throw new Error('이미지 데이터를 받지 못했습니다.');

    return `data:image/png;base64,${b64Data}`;
  },

  /**
   * API 키 없이 사용할 수 있는 데모 데이터 (샘플)
   * @param {string} whiskeyName
   * @returns {Object}
   */
  getDemoData(whiskeyName) {
    const demos = {
      'glenfiddich': {
        name: '글렌피딕 12년 / Glenfiddich 12 Year Old',
        nameEn: 'Glenfiddich 12 Year Old',
        nameKo: '글렌피딕 12년',
        country: '스코틀랜드',
        region: '스페이사이드',
        type: '싱글몰트 스카치 위스키',
        abv: '40%',
        origin: '글렌피딕은 1887년 윌리엄 그랜트가 가족과 함께 설립한 스코틀랜드에서 가장 오래된 가족 경영 증류소입니다. 게일어로 "사슴의 계곡"을 의미하는 글렌피딕은 세계에서 가장 많이 팔리는 싱글몰트 위스키로 자리잡았습니다.',
        flavor: '달콤한 배와 사과향, 생강과 오크의 은은한 우디함이 조화를 이룹니다. 부드럽고 크리미한 질감에 바닐라와 꿀의 달콤함이 가득하며, 피니시는 길고 상쾌하게 이어집니다.',
        feature: '세계 최초로 싱글몰트 위스키를 대중화시킨 선구자적 제품입니다. 가족 경영의 5대 전통을 이어오며 셰리 캐스크와 버번 캐스크를 절묘하게 블렌딩합니다. 위스키 입문자부터 전문가까지 모두를 만족시키는 균형 잡힌 맛이 특징입니다.',
        serve: '니트로 마시면 섬세한 과일향을 온전히 즐길 수 있습니다. 온더락으로 즐기면 차가운 온도가 단맛을 더욱 돋보이게 합니다. 진저에일과 1:4 비율의 하이볼로도 최고의 궁합을 자랑합니다.',
        emoji: '🍐🌿🪵',
        serveItems: [
          { icon: '🥃', title: '니트 / 스트레이트', desc: '상온에서 소량의 물 몇 방울을 추가하면 과일향이 더욱 풍부하게 열립니다.' },
          { icon: '🧊', title: '온더락', desc: '큰 얼음 하나에 부어 천천히 즐기면 바닐라와 꿀의 달콤함이 극대화됩니다.' },
          { icon: '🍋', title: '하이볼', desc: '진저에일 또는 토닉워터와 1:4 비율로 레몬 슬라이스 하나를 곁들이면 완성됩니다.' },
        ],
      },
    };

    const key = whiskeyName.toLowerCase().replace(/\s+/g, '');
    const matched = Object.keys(demos).find(k => key.includes(k));

    if (matched) return demos[matched];

    // 기본 데모 데이터 (미입력 위스키)
    return {
      name: `${whiskeyName} (데모 데이터)`,
      nameEn: whiskeyName,
      nameKo: whiskeyName,
      country: '스코틀랜드',
      region: '하이랜드',
      type: '싱글몰트 스카치 위스키',
      abv: '43%',
      origin: 'API 키를 설정하면 AI가 자동으로 위스키의 유래와 역사를 조사합니다. 설정 버튼을 눌러 OpenAI API 키를 입력해주세요.',
      flavor: '오크, 바닐라, 과일의 조화로운 맛과 향. API 키를 입력하면 실제 위스키 정보로 대체됩니다.',
      feature: 'API 키 없이 미리보기 모드입니다. 실제 생성 시 AI가 이 위스키만의 특징을 상세히 분석합니다.',
      serve: '니트, 온더락, 하이볼 등 다양한 방법을 추천합니다. API 키를 입력하면 위스키에 최적화된 음용법을 제안합니다.',
      emoji: '🥃✨🌿',
      serveItems: [
        { icon: '🥃', title: '니트 / 스트레이트', desc: '위스키 본연의 맛을 즐기는 가장 클래식한 방법입니다.' },
        { icon: '🧊', title: '온더락', desc: '얼음 위에 부어 차갑게 즐기면 부드러운 맛이 납니다.' },
        { icon: '💧', title: '하이볼', desc: '소다수와 함께 가볍게 즐길 수 있는 방법입니다.' },
      ],
    };
  },
};
