// 양봉 전문 용어 사전 및 음성인식(STT) 오인식 자동 보정 맵
// RDA 농촌진흥청 양봉 용어 표준

export const BEEKEEPING_VOCAB_MAP: Record<string, string> = {
  // 내검 관련
  '네 검': '내검',
  '내 겸': '내검',
  '뇌 검': '내검',
  '내건': '내검',
  '뇌검': '내검',
  '소문 앞': '소문(벌문) 앞',
  
  // 벌집 및 자재
  '소초관': '소초광',
  '소초강': '소초광',
  '소초빵': '소초광',
  '소초': '소초광',
  '소비 판': '소비(벌집)',
  '벌집 판': '소비',
  '개상': '계상(2층)',
  '계산': '계상',
  '개 상': '계상',
  '담상': '단상(1층)',
  '단산': '단상',
  '겨광판': '격왕판',
  '격왕탄': '격왕판',
  '격왕 판': '격왕판',
  '게포': '개포(보온덮개)',
  '사양기': '사양기(급액기)',
  '자동사양기': '자동사양기',

  // 여왕벌 및 생태
  '왕 때': '왕대',
  '왕 대': '왕대',
  '왕태': '왕대',
  '왕 떼': '왕대',
  '편성왕대': '변성왕대',
  '변성완대': '변성왕대',
  '변성 왕대': '변성왕대',
  '자연 왕대': '자연왕대',
  '갱신 왕대': '갱신왕대',
  '분봉 녀': '분봉열',
  '분동열': '분봉열',
  '분봉역': '분봉열',
  '분봉 열': '분봉열',
  '무왕 군': '무왕군',
  '무앙군': '무왕군',
  '이총': '이충',
  '2층 이충': '이충작업',
  '이충 날': '이충일',
  '교미 비행': '교미비행',
  '처녀왕': '처녀여왕벌',
  '산란왕': '산란여왕벌',

  // 봉개 및 유충
  '봄개': '봉개',
  '봉게': '봉개',
  '봉계': '봉개',
  '봉개 판': '봉개소비',
  '산란 판': '산란소비',
  '착봉 량': '착봉량',

  // 사양 및 먹이
  '화분 턱': '화분떡',
  '화분 떡': '화분떡',
  '대용 화분': '대용화분',
  '급에': '급액',
  '급 애': '급액',
  '당의': '당액',
  '설탕물': '당액(사양액)',
  '저밀 판': '저밀소비(꿀장)',

  // 병해충 및 도봉
  '은애': '꿀벌응애',
  '응에': '꿀벌응애',
  '음애': '꿀벌응애',
  '바로아': '바로아응애',
  '중국가시응애': '가시응애',
  '백무병': '백묵병(석고병)',
  '백묵 병': '백묵병',
  '부저 병': '부저병',
  '낭충봉아': '낭충봉아부패병',
  '낭충': '낭충봉아부패병',
  '도동': '도봉(벌도둑)',
  '노봉': '도봉',
  '노제마': '노제마병'
};

/**
 * 음성 인식된 비정형 텍스트를 양봉 전문 용어 사전 기반으로 전처리 교정합니다.
 */
export function correctBeekeepingSpeech(rawText: string): string {
  let cleaned = rawText;
  for (const [wrong, correct] of Object.entries(BEEKEEPING_VOCAB_MAP)) {
    const regex = new RegExp(wrong, 'gi');
    cleaned = cleaned.replace(regex, correct);
  }
  return cleaned;
}

/**
 * 정규식 기반 간이 파서 (AI 오프라인/빠른 모드 지원)
 */
export function quickParseInspectionText(text: string, defaultColonyNumber: number = 1) {
  const corrected = correctBeekeepingSpeech(text);

  // 벌통 번호 추출: "3번", "제 3통", "3호", "벌통 3"
  const colonyMatch = corrected.match(/(\d+)\s*(?:번|호|통|벌통)/);
  const colonyNumber = colonyMatch ? parseInt(colonyMatch[1], 10) : defaultColonyNumber;

  // 소비(벌집) 장수 추출: "소비 6장", "6매", "7장"
  const frameMatch = corrected.match(/(\d+)\s*(?:장|매|소비)/);
  const frameCount = frameMatch ? parseInt(frameMatch[1], 10) : 6;

  // 착봉 매수
  const beeFrameMatch = corrected.match(/착봉\s*(\d+)/);
  const beeFrames = beeFrameMatch ? parseInt(beeFrameMatch[1], 10) : Math.max(1, frameCount - 1);

  // 왕대 개수
  const queenCellMatch = corrected.match(/왕대\s*(\d+)\s*개?/);
  const queenCellCount = queenCellMatch ? parseInt(queenCellMatch[1], 10) : (corrected.includes('왕대') ? 1 : 0);

  // 여왕 상태
  let queenStatus: '정상확인' | '미확인' | '망실의심' | '무왕군확정' | '신여왕산란' = '미확인';
  if (corrected.includes('여왕 봄') || corrected.includes('여왕 확인') || corrected.includes('산란 양호') || corrected.includes('산란 잘함')) {
    queenStatus = '정상확인';
  } else if (corrected.includes('무왕') || corrected.includes('여왕 없음') || corrected.includes('여왕 망실')) {
    queenStatus = '무왕군확정';
  }

  // 조치사항 감지
  const actionsTaken: string[] = [];
  if (corrected.includes('왕대 제거') || corrected.includes('왕대 뗌') || corrected.includes('왕대 땀')) {
    actionsTaken.push('왕대 제거');
  }
  if (corrected.includes('화분떡') || corrected.includes('대용화분')) {
    actionsTaken.push('대용화분(화분떡) 급여');
  }
  if (corrected.includes('급액') || corrected.includes('사양') || corrected.includes('당액')) {
    actionsTaken.push('당액(사양) 급여');
  }
  if (corrected.includes('소초광') || corrected.includes('소초 투입') || corrected.includes('벌집 넣음')) {
    actionsTaken.push('소초광 증소 투입');
  }
  if (corrected.includes('방제') || corrected.includes('응애약') || corrected.includes('스트립')) {
    actionsTaken.push('응애 방제약 투여');
  }

  return {
    raw: text,
    corrected,
    colonyNumber,
    frameCount,
    beeFrames,
    queenStatus,
    queenCellCount,
    actionsTaken,
  };
}
