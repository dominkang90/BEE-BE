// Types adhering to RDA (농촌진흥청) 『농업기술길잡이 015 – 양봉』 Standards

export type RegionType = 'jeju' | 'southern' | 'central' | 'northern';

export interface DailyWeatherRecord {
  date: string; // YYYY-MM-DD
  dayLabel: string; // e.g. 8/13 (수)
  temperature: number; // 대표/평균 기온 (℃)
  tempMin?: number; // 최저 기온 (℃)
  tempMax?: number; // 최고 기온 (℃)
  condition: '맑음' | '구름조금' | '흐림' | '비/강풍';
  windSpeed: number; // 풍속 (m/s)
  suitability: 'OPTIMAL' | 'ACCEPTABLE' | 'POOR'; // 내검 적합도
}

export interface ApiaryWeather {
  temperature: number; // 기온 (℃)
  windSpeed: number; // 풍속 (m/s)
  condition: '맑음' | '구름조금' | '흐림' | '비/강풍';
  humidity?: number; // 습도 (%)
  recent7Days?: DailyWeatherRecord[]; // 최근 7일간 기온/날씨 추이 데이터
}

export interface Apiary {
  id: string;
  name: string;
  location: string;
  region: RegionType;
  primaryNectarSource: string; // e.g. 아까시나무, 밤나무, 유채, 피나무
  estimatedBloomDate: string; // YYYY-MM-DD (e.g. 2026-05-15)
  totalColonies: number;
  weather: ApiaryWeather;
  linkedSpreadsheetId?: string;
  linkedSpreadsheetUrl?: string;
  lastSyncedAt?: string;
}

// RDA 표 7 & 표 8 준수: 봉군 및 개별/전체 검사기록표
export interface Colony {
  id: string;
  colonyNumber: number; // 벌통 번호 (1, 2, 3...)
  species: '서양종(이탈리안)' | '서양종(카니올란)' | '토종벌(동양종)';
  boxType: '단상(1층)' | '계상(2층)' | '3단계상';
  queenBirthDate?: string;
  queenIntroDate?: string;
  queenStatus: '정상확인' | '미확인' | '망실의심' | '무왕군확정' | '신여왕산란';
  frameCount: number; // 벌집(소비) 수 (매)
  beeFrames: number; // 착봉 매수 (실제 벌이 붙어있는 소비 수)
  broodFrames: number; // 봉개/유충/알 육아 소비 수
  honeyFrames: number; // 저밀(꿀) 소비 수
  pollenFrames: number; // 화분 소비 수
  queenCellCount: number; // 발견된 왕대 개수
  queenCellType: '없음' | '자연왕대' | '갱신왕대(1~2개)' | '분봉왕대(하단다수)' | '변성왕대(일벌방확대)';
  miteInfestationRate?: number; // 응애 기생률 (%)
  healthStatus: '건강강군' | '보통군' | '약군' | '분봉열발생' | '여왕망실' | '질병의심';
  notes?: string;
  qrCode?: string;
  updatedAt: string;
}

export type InspectionType = '전면내검' | '부분내검' | '벌문(소문)밖관찰' | '음성간편내검';

// RDA 표 6 & 표 7: 내검 상세 기록
export interface InspectionRecord {
  id: string;
  colonyId: string;
  colonyNumber: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  inspectionType: InspectionType;
  temperature: number; // 기온 (℃)
  weather: '맑음' | '구름조금' | '흐림' | '비/강풍';
  
  // 측정 수치
  frameCount: number;
  beeFrames: number;
  broodFrames: number;
  honeyFrames: number;
  pollenFrames: number;
  
  // 상태 판정
  queenObserved: boolean;
  queenStatus: '정상확인' | '미확인' | '망실의심' | '무왕군확정' | '신여왕산란';
  eggAndLarvaeState: '매우양호' | '양호' | '산란적음' | '산란없음';
  cappedBroodState: '치밀양호' | '구멍많음' | '미약';
  
  // 왕대 및 분봉열
  queenCellCount: number;
  queenCellType: '없음' | '자연왕대' | '갱신왕대(1~2개)' | '분봉왕대(하단다수)' | '변성왕대(일벌방확대)';
  
  // 이상 징후 체크리스트 (룰 엔진 연결)
  symptoms: {
    chalkbroodMummies: boolean; // 소문 앞 흰/검은 미라 (백묵병)
    crawlingDeformedBees: boolean; // 기어다니는 날개불구벌 (응애 극심)
    deadBeesAtEntrance: boolean; // 굶주림 먹이부족
    dysenterySpots: boolean; // 벌통 벽 설사 배설흔 (노제마병)
    queenlessnessHum: boolean; // 소문 소란 및 특이 진동음 (무왕 상태)
    robbingActivity: boolean; // 소문 앞 격렬한 싸움 (도봉)
    excessiveDroneBrood: boolean; // 수벌방 이상 과다
  };

  // 현장 조치 사항
  actionsTaken: string[];
  notes?: string;
  photoUrl?: string;
  ruleAlertsTriggered?: string[];
  voiceTranscript?: string;
}

// 처치 및 방제 이력
export interface TreatmentRecord {
  id: string;
  colonyId?: string; // 특정 벌통 또는 'ALL'(전체 봉장)
  date: string;
  type: '응애방제' | '대용화분급여' | '당액급여' | '소초광투입' | '계상올리기' | '인공분봉' | '합봉' | '약제소독';
  chemicalCategory?: '아미트라즈계' | '티몰/식물유래' | '개미산(유기산)' | '옥살산(훈증/흘림)' | '플루발리네이트(피레스로이드)' | '기타';
  details: string;
  operator: string;
  cost?: number;
  repeatCountNotice?: string;
}

// 여왕벌 16일 육성 주기 추적 (Queen Rearing)
export interface QueenRearingBatch {
  id: string;
  batchName: string;
  sourceQueenColony: number; // 우량 원종모군 번호
  cellBuilderColony: number; // 육성군 번호
  matingNucCount: number; // 교미상 수
  startDate: string; // 이충(Larva grafting) 일자
  currentDay: number; // 0 ~ 20일
  targetAcaciaBloomSync?: string;
  status: '진행중' | '교미성공' | '산란개시' | '실패/중단';
  steps: {
    day: number;
    title: string;
    description: string;
    isCompleted: boolean;
    weatherCritical: boolean;
    actionDate: string;
  }[];
}

// 역산 캘린더 항목 (Reverse Calendar Item)
export interface ReverseCalendarTask {
  id: string;
  dDayOffset: number; // e.g. -40, -30, -18, 0, +7, +100
  title: string;
  category: '채밀역산' | '응애방제' | '화분급여' | '계상조성' | '월동준비' | '여왕육성';
  targetDate: string;
  importance: 'CRITICAL' | 'HIGH' | 'NORMAL';
  description: string;
  rdaReference: string; // 농업기술길잡이 015 양봉 근거 페이지
  isCompleted: boolean;
  syncedToGoogleCalendar?: boolean;
}

// 응애 간이 진단 및 계산기
export interface MiteTestResult {
  id: string;
  colonyNumber: number;
  testDate: string;
  testMethod: '바닥시트지낙하법(30분)' | '가루설탕진탕법(일벌300마리)' | '알코올세척법' | '수벌방개봉검사';
  sampleBeeCount: number;
  miteCount: number;
  calculatedRate: number; // %
  severity: '안전(1%이하)' | '주의(1~3%)' | '위험(3%이상 즉시방제)';
  chemicalRotationWarning?: string;
  actionGuidance: string;
}

// 채밀 및 수확 기록 (RDA 벌꿀 등급제 규격 반영)
export interface HarvestRecord {
  id: string;
  date: string;
  honeyType: '아까시꿀' | '밤꿀' | '잡화꿀' | '화분(비폴렌)' | '프로폴리스' | '로열젤리';
  quantityKg: number;
  bottlesCount: number;
  participatingColonies: number;
  averageYieldPerColony: number;
  brix?: number; // 당도 (°Brix, 농진청 1+등급: 80°Bx 이상, 1등급: 78~80°Bx)
  moisturePercent?: number; // 수분함량 (%, 1+등급: 18.5% 이하, 1등급: 20.0% 이하)
  colorName?: '수백색(Water White)' | '담황색(Extra Light Amber)' | '황금색(Golden)' | '호박색(Amber)' | '암갈색(Dark Amber)';
  qualityGrade?: '1+등급(프리미엄)' | '1등급(우수)' | '2등급(보통)' | '검사전';
  notes?: string;
}
