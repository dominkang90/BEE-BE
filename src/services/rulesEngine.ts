import { Apiary, Colony, InspectionRecord, MiteTestResult, QueenRearingBatch, ReverseCalendarTask } from '../types/beekeeping';

export interface WeatherCheckResult {
  canInspect: boolean;
  type: '전면내검권장' | '부분내검만가능' | '내검금지(경고)';
  suitability: 'OPTIMAL' | 'ACCEPTABLE' | 'POOR';
  temperature: number;
  message: string;
  rdaReference: string;
}

/**
 * RULE-001: 기온 및 기상 조건별 내검 가능 판정
 * 농촌진흥청 양봉길잡이 제4장 봉군 검사 기준
 */
export function evaluateInspectionWeather(
  temperature: number, 
  windSpeedOrIsBad: number | boolean = false,
  condition?: string
): WeatherCheckResult {
  const isBadWeather = typeof windSpeedOrIsBad === 'boolean'
    ? windSpeedOrIsBad
    : windSpeedOrIsBad > 4.0 || (condition ? condition.includes('비') || condition.includes('강풍') : false);

  if (isBadWeather) {
    return {
      canInspect: false,
      type: '내검금지(경고)',
      suitability: 'POOR',
      temperature,
      message: '비나 강풍(4m/s 초과) 시 내검을 삼가세요. 벌의 공격성이 증가하고 유충이 냉해를 입습니다.',
      rdaReference: '농업기술길잡이 015 양봉, p.78',
    };
  }

  if (temperature >= 16 && temperature <= 30) {
    return {
      canInspect: true,
      type: '전면내검권장',
      suitability: 'OPTIMAL',
      temperature,
      message: `현재 기온(${temperature}℃)은 전면 내검(소비 반출 및 산란정밀확인)에 최적입니다.`,
      rdaReference: '농업기술길잡이 015 양봉, p.79 (전면검사 적정 16~30℃)',
    };
  } else if (temperature >= 8 && temperature < 16) {
    return {
      canInspect: true,
      type: '부분내검만가능',
      suitability: 'ACCEPTABLE',
      temperature,
      message: `현재 기온(${temperature}℃)은 다소 낮습니다. 소비를 오래 노출하지 말고 먹이 및 군세만 신속히 확인하는 부분 내검을 실시하세요.`,
      rdaReference: '농업기술길잡이 015 양봉, p.80 (이른 봄 첫 내검 8℃ 이상)',
    };
  } else {
    return {
      canInspect: false,
      type: '내검금지(경고)',
      suitability: 'POOR',
      temperature,
      message: `🚨 기온(${temperature}℃)이 너무 낮거나 높습니다. 봉구 파손 및 유충 동상, 귀소 실패 위험으로 내검을 중지하세요.`,
      rdaReference: '농업기술길잡이 015 양봉, p.80 (5℃ 이하 내검 엄금)',
    };
  }
}

/**
 * RULE-014: 계상(2층 벌통) 올리기 자격 판정
 */
export function evaluateSuperAddition(colony: Colony) {
  const isEligible = colony.beeFrames >= 8 && colony.broodFrames >= 3;
  return {
    isEligible,
    title: isEligible ? '계상 올리기 적기입니다' : '아직 단상 증소/군세 확장 단계입니다',
    details: isEligible
      ? `착봉 ${colony.beeFrames}매, 봉개번데기 ${colony.broodFrames}장으로 계상 올리기 기준(8매 이상 + 번데기 3장 이상)을 충족합니다.`
      : `현재 착봉 ${colony.beeFrames}매 (기준: 8매), 번데기 ${colony.broodFrames}장 (기준: 3장). 군세가 더 확장된 후 계상을 올리세요.`,
    checklist: [
      '단상에서 노숙 봉개 번데기 2~3장을 선별하여 계상으로 인상',
      '계상 양쪽 외측에 저밀소비 배치',
      '단상 빈자리에 신규 소초광 1~2장 투입하여 여왕 산란 공간 확보',
      '여왕을 1층 단상에 격리하고 단상과 계상 사이에 격왕판 설치',
    ],
    rdaReference: '농업기술길잡이 015 양봉, 제5장 계상 사육법 p.112',
  };
}

/**
 * RULE-022: 왕대 유형 및 분봉열 판정 트리
 */
export function evaluateQueenCells(
  cellCount: number,
  location: '벌집하단' | '벌집주변부' | '일벌방확대변성',
  queenObserved: boolean
) {
  if (cellCount === 0) {
    return {
      status: '정상',
      type: '없음',
      severity: 'NORMAL',
      action: '주기적인 산란 및 군세 관찰을 유지하세요.',
      rdaReference: '농업기술길잡이 015 양봉, p.84',
    };
  }

  if (location === '벌집하단' && cellCount >= 5) {
    return {
      status: '분봉열 발생 경보 (비상)',
      type: '분봉왕대',
      severity: 'CRITICAL',
      action: '분봉열 해소 조치 즉시 시행: 왕대 전부 제거, 산란 공간(소초광) 확보, 환기 개선, 또는 인공분봉(원통 보전)',
      details: '방치 시 외역봉의 50% 이상이 날아가 아까시 채밀 수확량이 70% 이상 급감합니다.',
      rdaReference: '농업기술길잡이 015 양봉, p.85 (분봉열 방지 대책)',
    };
  }

  if (location === '벌집주변부' && cellCount <= 3 && queenObserved) {
    return {
      status: '자연 갱신 왕대 (정상)',
      type: '갱신왕대',
      severity: 'LOW',
      action: '노령 여왕벌을 스스로 교체하려는 자연스러운 현상입니다. 왕대를 파괴하지 말고 자연 출방을 지켜보세요.',
      rdaReference: '농업기술길잡이 015 양봉, p.86',
    };
  }

  if (!queenObserved || location === '일벌방확대변성') {
    return {
      status: '여왕벌 망실에 따른 변성왕대',
      type: '변성왕대',
      severity: 'HIGH',
      action: '기존 여왕이 망실되었습니다. 가장 실한 변성왕대 1~2개만 남기고 나머지는 제거하거나, 우량 교미여왕을 신속히 유입하세요.',
      rdaReference: '농업기술길잡이 015 양봉, p.87',
    };
  }

  return {
    status: '왕대 관찰 필요',
    type: '자연왕대',
    severity: 'MEDIUM',
    action: '3~4일 후 왕대 봉개 여부 및 여왕벌 산란 상태를 재검사하세요.',
    rdaReference: '농업기술길잡이 015 양봉, p.85',
  };
}

/**
 * RULE-031: 응애 기생률 및 방제 임계값 계산기
 */
export function calculateMiteInfestation(
  method: '바닥시트지낙하법(30분)' | '가루설탕진탕법(일벌300마리)' | '알코올세척법' | '수벌방개봉검사',
  miteCount: number,
  sampleBeeCount: number = 300,
  recentChemicalUsed?: string
): MiteTestResult {
  let rate = 0;
  let severity: '안전(1%이하)' | '주의(1~3%)' | '위험(3%이상 즉시방제)' = '안전(1%이하)';
  let guidance = '';

  if (method === '가루설탕진탕법(일벌300마리)' || method === '알코올세척법') {
    rate = Number(((miteCount / Math.max(50, sampleBeeCount)) * 100).toFixed(2));
  } else if (method === '바닥시트지낙하법(30분)') {
    // 30분 훈연 낙하 기준 간이 환산식
    rate = Number((miteCount * 0.4).toFixed(2));
  } else {
    // 수벌방 100방 검사
    rate = Number(((miteCount / 100) * 100).toFixed(2));
  }

  if (rate <= 1.0) {
    severity = '안전(1%이하)';
    guidance = '농진청 기준 허용 기생률(1% 이하)을 만족합니다. 정기 예찰을 유지하세요.';
  } else if (rate <= 3.0) {
    severity = '주의(1~3%)';
    guidance = '주의 단계입니다. 채밀 직후 또는 무밀기에 친환경 약제(티몰, 옥살산 등)로 예방적 방제를 준비하세요.';
  } else {
    severity = '위험(3%이상 즉시방제)';
    guidance = '🚨 즉시 방제 필수! 방치 시 8~9월 월동벌 양성기에 군세가 급격히 무너져 월동 폐사의 주원인이 됩니다.';
  }

  let chemicalRotationWarning: string | undefined;
  if (recentChemicalUsed?.includes('플루발리네이트') || recentChemicalUsed?.includes('아미트라즈')) {
    chemicalRotationWarning = '⚠️ 약제 내성 주의: 플루발리네이트/아미트라즈계 합성약제는 연속 사용 시 저항성이 급증합니다. 이번에는 개미산/티몰/옥살산 등 다른 성분으로 교차 처리하세요.';
  }

  return {
    id: `mite-${Date.now()}`,
    colonyNumber: 1,
    testDate: new Date().toISOString().split('T')[0],
    testMethod: method,
    sampleBeeCount,
    miteCount,
    calculatedRate: rate,
    severity,
    chemicalRotationWarning,
    actionGuidance: guidance,
  };
}

/**
 * RULE-045: 월동 먹이(저밀 소비) 충분성 계산기
 */
export function evaluateWinteringFood(beeFrames: number, honeyFrames: number, cappedPercentage: number = 80) {
  let requiredHoneyFrames = 4;
  if (beeFrames <= 4) requiredHoneyFrames = 4;
  else if (beeFrames <= 6) requiredHoneyFrames = 5;
  else if (beeFrames <= 8) requiredHoneyFrames = 6;
  else requiredHoneyFrames = 8; // 계상 월동

  const isSufficient = honeyFrames >= requiredHoneyFrames && cappedPercentage >= 80;
  const deficit = Math.max(0, requiredHoneyFrames - honeyFrames);

  return {
    isSufficient,
    requiredHoneyFrames,
    currentHoneyFrames: honeyFrames,
    deficit,
    cappedPercentage,
    recommendation: isSufficient
      ? '월동 먹이가 충분하며 봉개 상태가 양호합니다 (저밀 소비 1장당 2.5~3kg 확보).'
      : `월동 먹이가 ${deficit}장 부족하거나 밀개율이 80% 미만입니다. 9월 하순까지 농축 당액(설탕 2 : 물 1)을 집중 급여하세요.`,
    rdaReference: '농업기술길잡이 015 양봉, 제6장 월동 관리 p.145',
  };
}

/**
 * 공식 A & B: 아까시 개화 예상일 기준 1년치 연간 역산 캘린더 자동 생성기
 * (D-40 채밀군 역산 + 가을 8~9월 월동벌 역산 + 연 4회 응애 방제)
 */
export function generateReverseCalendar(bloomDateStr: string, region: string = 'southern'): ReverseCalendarTask[] {
  const bloomDate = new Date(bloomDateStr);
  const getOffsetDate = (days: number) => {
    const d = new Date(bloomDate);
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  const currentYear = bloomDate.getFullYear();

  return [
    {
      id: 'task-spring-inspection',
      dDayOffset: -90,
      title: '봄철 첫 내검 및 보온 강화',
      category: '채밀역산',
      targetDate: region === 'jeju' ? `${currentYear}-01-20` : region === 'southern' ? `${currentYear}-02-10` : `${currentYear}-02-25`,
      importance: 'HIGH',
      description: '기온 8℃ 이상 맑은 날씨에 부분 내검 실시. 착봉 압축(3~4매), 화분떡 급여 시작, 급수기 가동.',
      rdaReference: '농업기술길잡이 015 양봉, p.96',
      isCompleted: true,
    },
    {
      id: 'task-mite-spring',
      dDayOffset: -80,
      title: '1차 봄철 응애 방제 (월동 직후)',
      category: '응애방제',
      targetDate: getOffsetDate(-80),
      importance: 'CRITICAL',
      description: '육아 시작 직후 또는 산란 초기 봉개 전 응애를 박멸해야 봄철 군세 증식이 폭발적으로 일어납니다.',
      rdaReference: '농업기술길잡이 015 양봉, p.178',
      isCompleted: true,
    },
    {
      id: 'task-d40-boost',
      dDayOffset: -40,
      title: '⭐ [D-40] 여왕벌 집중 산란 유도 피크일 (핵심 공식)',
      category: '채밀역산',
      targetDate: getOffsetDate(-40),
      importance: 'CRITICAL',
      description: '알에서 일벌 출방(21일) + 내역(18일) = 총 40일. 지금 낳은 알이 아까시 만개일에 외역 채밀 일벌이 됩니다. 대용화분 3~4차 급여 및 소초광 확보.',
      rdaReference: '농업기술길잡이 015 양봉, p.102 (채밀군 역산 공식)',
      isCompleted: false,
    },
    {
      id: 'task-d30-pollen',
      dDayOffset: -30,
      title: '[D-30] 대용화분 2차/3차 보충 및 급수 점검',
      category: '화분급여',
      targetDate: getOffsetDate(-30),
      importance: 'HIGH',
      description: '산란 유충 소비가 급증하는 시기. 화분떡이 떨어지지 않도록 7~10일 간격 보충 (봉군당 2kg 총량).',
      rdaReference: '농업기술길잡이 015 양봉, p.99',
      isCompleted: false,
    },
    {
      id: 'task-d20-super',
      dDayOffset: -20,
      title: '[D-20] 계상 올리기 및 격왕판 설치',
      category: '계상조성',
      targetDate: getOffsetDate(-20),
      importance: 'CRITICAL',
      description: '단상 8매(번데기 3~4장) 도달 시 계상 조성. 봉개 번데기 2층으로 인상, 1층에 소초광 투입 및 격왕판으로 여왕 1층 격리.',
      rdaReference: '농업기술길잡이 015 양봉, p.112',
      isCompleted: false,
    },
    {
      id: 'task-d10-swarm-check',
      dDayOffset: -10,
      title: '[D-10] 분봉열 억제 정밀 검사 및 정리 채밀',
      category: '채밀역산',
      targetDate: getOffsetDate(-10),
      importance: 'HIGH',
      description: '계상 하단 왕대 발생 여부 확인 및 제거. 아까시 개화 직전 사양꿀 비우기(정리 채밀)를 완료하여 순수 벌꿀 등급 확보.',
      rdaReference: '농업기술길잡이 015 양봉, p.118',
      isCompleted: false,
    },
    {
      id: 'task-d0-harvest',
      dDayOffset: 0,
      title: '🌸 [D-Day] 아까시 주 밀원 개화 및 본 채밀 시작',
      category: '채밀역산',
      targetDate: getOffsetDate(0),
      importance: 'CRITICAL',
      description: '아까시꽃 만개. 계상 저장벌집 밀개 1/3 이상 진행 시 채밀 실시. 당도 19% 이상 고품질 꿀 수확.',
      rdaReference: '농업기술길잡이 015 양봉, p.122',
      isCompleted: false,
    },
    {
      id: 'task-mite-post-harvest',
      dDayOffset: +15,
      title: '2차 응애 방제 (아까시 채밀 직후)',
      category: '응애방제',
      targetDate: getOffsetDate(+15),
      importance: 'HIGH',
      description: '채밀이 끝난 직후 봉군에 증식한 응애 밀도를 즉시 진단하고 1회 방제 실시.',
      rdaReference: '농업기술길잡이 015 양봉, p.180',
      isCompleted: false,
    },
    {
      id: 'task-autumn-winter-bees',
      dDayOffset: +100,
      title: '🍂 [가을 8/25~9/15] 월동벌 육성 집중 산란기 (양봉의 새해)',
      category: '월동준비',
      targetDate: `${currentYear}-08-25`,
      importance: 'CRITICAL',
      description: '이 시기에 태어난 벌이 내년 봄까지 살아남는 진짜 월동벌입니다. 응애 집중 박멸 및 월동 먹이 공급 필수!',
      rdaReference: '농업기술길잡이 015 양봉, p.138 (월동벌 역산 공식)',
      isCompleted: false,
    },
    {
      id: 'task-wintering-mite',
      dDayOffset: +150,
      title: '3차/4차 월동 전 최종 응애 방제 (옥살산 훈증)',
      category: '응애방제',
      targetDate: `${currentYear}-10-25`,
      importance: 'CRITICAL',
      description: '산란이 완전히 중단된 봉개 번데기 0장 시점에 옥살산 훈증 또는 흘림 처리 시 응애 방제율 95% 이상 달성.',
      rdaReference: '농업기술길잡이 015 양봉, p.182',
      isCompleted: false,
    },
  ];
}

/**
 * 16일 여왕벌 인공 육성 주기 워크플로우 생성기
 */
export function generateQueenRearingSteps(startDateStr: string) {
  const start = new Date(startDateStr);
  const getDate = (days: number) => {
    const d = new Date(start);
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  return [
    {
      day: 0,
      title: 'D-0: 인공 이충(Grafting)',
      description: '부화 1일 미만(부화 후 24시간 이내)의 어린 유충을 왕완에 조심스럽게 이충하여 무왕 육성군에 투입.',
      isCompleted: true,
      weatherCritical: false,
      actionDate: getDate(0),
    },
    {
      day: 3,
      title: 'D-3: 인공 왕대 조성율(접수율) 확인',
      description: '이충한 왕완에 로열젤리가 충분히 차오르고 왕대가 길어지는지 육성군 검사 (접수율 80% 이상 목표).',
      isCompleted: true,
      weatherCritical: false,
      actionDate: getDate(3),
    },
    {
      day: 5,
      title: 'D-5: 왕대 봉개(밀봉)',
      description: '여왕벌방이 완전히 덮임. 일벌들이 번데기 발육에 집중할 수 있도록 외부 진동 및 충격 절대 금지.',
      isCompleted: false,
      weatherCritical: false,
      actionDate: getDate(5),
    },
    {
      day: 10,
      title: 'D-10: 숙성 왕대 보호기 씌우기 및 교미상 이식',
      description: '출방 1~2일 전. 왕대 끝이 거뭇해짐. 왕대보호기를 씌우거나 미니 교미상(교미군)에 1개씩 안전하게 분배 이식.',
      isCompleted: false,
      weatherCritical: true,
      actionDate: getDate(10),
    },
    {
      day: 11,
      title: 'D-11~12: 처녀 여왕벌 출방(탄생)',
      description: '16일 만에 처녀왕 출방 완료. 날개 기형 및 다리 손상 여부 육안 확인.',
      isCompleted: false,
      weatherCritical: false,
      actionDate: getDate(11),
    },
    {
      day: 16,
      title: 'D-16~18: 교미 비행(Mating Flight) ★날씨 최우선',
      description: '기온 20℃ 이상, 바람 4m/s 이하의 맑은 오후에 공중에서 수벌들과 교미 비행 실시.',
      isCompleted: false,
      weatherCritical: true,
      actionDate: getDate(16),
    },
    {
      day: 21,
      title: 'D-21: 첫 산란 확인 및 본봉군 유입',
      description: '교미 성공 후 3~5일 뒤 소비 중앙에 첫 알(산란) 확인. 정상 산란 확인 시 색상 마킹 후 본봉군 안착.',
      isCompleted: false,
      weatherCritical: false,
      actionDate: getDate(21),
    },
  ];
}
