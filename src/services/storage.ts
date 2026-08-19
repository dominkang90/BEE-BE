import { Apiary, Colony, DailyWeatherRecord, HarvestRecord, InspectionRecord, QueenRearingBatch, ReverseCalendarTask, TreatmentRecord } from '../types/beekeeping';
import { generateQueenRearingSteps, generateReverseCalendar } from './rulesEngine';

const STORAGE_KEYS = {
  APIARY: 'smart_beekeeping_apiary',
  COLONIES: 'smart_beekeeping_colonies',
  INSPECTIONS: 'smart_beekeeping_inspections',
  TREATMENTS: 'smart_beekeeping_treatments',
  QUEEN_BATCHES: 'smart_beekeeping_queen_batches',
  REVERSE_TASKS: 'smart_beekeeping_reverse_tasks',
  HARVESTS: 'smart_beekeeping_harvests',
  SPREADSHEET_ID: 'smart_beekeeping_spreadsheet_id',
  SPREADSHEET_URL: 'smart_beekeeping_spreadsheet_url',
};

export const DEFAULT_RECENT_7DAYS_WEATHER: DailyWeatherRecord[] = [
  {
    date: '2026-08-13',
    dayLabel: '8/13 (목)',
    temperature: 24.2,
    tempMin: 18.5,
    tempMax: 27.8,
    condition: '맑음',
    windSpeed: 1.8,
    suitability: 'OPTIMAL',
  },
  {
    date: '2026-08-14',
    dayLabel: '8/14 (금)',
    temperature: 25.1,
    tempMin: 19.2,
    tempMax: 29.0,
    condition: '맑음',
    windSpeed: 2.3,
    suitability: 'OPTIMAL',
  },
  {
    date: '2026-08-15',
    dayLabel: '8/15 (토)',
    temperature: 23.8,
    tempMin: 18.0,
    tempMax: 26.5,
    condition: '구름조금',
    windSpeed: 3.1,
    suitability: 'OPTIMAL',
  },
  {
    date: '2026-08-16',
    dayLabel: '8/16 (일)',
    temperature: 21.5,
    tempMin: 17.1,
    tempMax: 24.2,
    condition: '흐림',
    windSpeed: 2.8,
    suitability: 'ACCEPTABLE',
  },
  {
    date: '2026-08-17',
    dayLabel: '8/17 (월)',
    temperature: 19.8,
    tempMin: 15.6,
    tempMax: 22.4,
    condition: '비/강풍',
    windSpeed: 4.6,
    suitability: 'POOR',
  },
  {
    date: '2026-08-18',
    dayLabel: '8/18 (화)',
    temperature: 22.0,
    tempMin: 16.8,
    tempMax: 25.3,
    condition: '맑음',
    windSpeed: 2.1,
    suitability: 'OPTIMAL',
  },
  {
    date: '2026-08-19',
    dayLabel: '8/19 (오늘)',
    temperature: 24.0,
    tempMin: 18.2,
    tempMax: 28.1,
    condition: '맑음',
    windSpeed: 1.9,
    suitability: 'OPTIMAL',
  },
];

export const DEFAULT_APIARY: Apiary = {
  id: 'apiary-main',
  name: '지리산 청정 솔루션 봉장 (RDA 표준)',
  location: '전라남도 구례군 문척면',
  region: 'southern',
  primaryNectarSource: '아까시나무 (주밀원) & 밤나무',
  estimatedBloomDate: '2026-05-10',
  totalColonies: 8,
  weather: {
    temperature: 24,
    windSpeed: 1.9,
    condition: '맑음',
    humidity: 55,
    recent7Days: DEFAULT_RECENT_7DAYS_WEATHER,
  },
};

export const INITIAL_COLONIES: Colony[] = [
  {
    id: 'colony-1',
    colonyNumber: 1,
    species: '서양종(이탈리안)',
    boxType: '계상(2층)',
    queenBirthDate: '2025-06-15',
    queenStatus: '정상확인',
    frameCount: 12,
    beeFrames: 11,
    broodFrames: 5,
    honeyFrames: 4,
    pollenFrames: 2,
    queenCellCount: 0,
    queenCellType: '없음',
    miteInfestationRate: 0.3,
    healthStatus: '건강강군',
    notes: '채밀 주력군. 산란권 매우 치밀하고 착봉 우수함.',
    updatedAt: '2026-08-18',
  },
  {
    id: 'colony-2',
    colonyNumber: 2,
    species: '서양종(이탈리안)',
    boxType: '계상(2층)',
    queenBirthDate: '2025-05-20',
    queenStatus: '정상확인',
    frameCount: 10,
    beeFrames: 9,
    broodFrames: 4,
    honeyFrames: 3,
    pollenFrames: 2,
    queenCellCount: 12,
    queenCellType: '분봉왕대(하단다수)',
    miteInfestationRate: 0.5,
    healthStatus: '분봉열발생',
    notes: '소비 하단에 분봉왕대 다수 형성됨. 분봉열 해소 및 소초광 투입 필요.',
    updatedAt: '2026-08-19',
  },
  {
    id: 'colony-3',
    colonyNumber: 3,
    species: '서양종(카니올란)',
    boxType: '단상(1층)',
    queenBirthDate: '2024-08-10',
    queenStatus: '망실의심',
    frameCount: 6,
    beeFrames: 4,
    broodFrames: 1,
    honeyFrames: 2,
    pollenFrames: 1,
    queenCellCount: 3,
    queenCellType: '변성왕대(일벌방확대)',
    miteInfestationRate: 1.2,
    healthStatus: '여왕망실',
    notes: '소문 앞 소란음 발생. 일벌방 확대 변성왕대 3개 확인. 교미왕 유입 권장.',
    updatedAt: '2026-08-17',
  },
  {
    id: 'colony-4',
    colonyNumber: 4,
    species: '서양종(이탈리안)',
    boxType: '단상(1층)',
    queenBirthDate: '2025-07-01',
    queenStatus: '정상확인',
    frameCount: 7,
    beeFrames: 7,
    broodFrames: 4,
    honeyFrames: 2,
    pollenFrames: 1,
    queenCellCount: 0,
    queenCellType: '없음',
    miteInfestationRate: 0.4,
    healthStatus: '건강강군',
    notes: '번데기 3장 이상 도달. 다음 주 계상 올리기 대상.',
    updatedAt: '2026-08-19',
  },
  {
    id: 'colony-5',
    colonyNumber: 5,
    species: '서양종(이탈리안)',
    boxType: '단상(1층)',
    queenBirthDate: '2025-04-12',
    queenStatus: '정상확인',
    frameCount: 6,
    beeFrames: 5,
    broodFrames: 2,
    honeyFrames: 2,
    pollenFrames: 1,
    queenCellCount: 2,
    queenCellType: '갱신왕대(1~2개)',
    miteInfestationRate: 0.6,
    healthStatus: '보통군',
    notes: '소비 중앙에 자연 갱신왕대 2개. 노령 여왕 교체 준비 중.',
    updatedAt: '2026-08-18',
  },
  {
    id: 'colony-6',
    colonyNumber: 6,
    species: '토종벌(동양종)',
    boxType: '단상(1층)',
    queenBirthDate: '2025-08-01',
    queenStatus: '정상확인',
    frameCount: 5,
    beeFrames: 5,
    broodFrames: 3,
    honeyFrames: 1,
    pollenFrames: 1,
    queenCellCount: 0,
    queenCellType: '없음',
    miteInfestationRate: 0.1,
    healthStatus: '건강강군',
    notes: '토종벌 산란 상태 매우 활발함.',
    updatedAt: '2026-08-15',
  },
  {
    id: 'colony-7',
    colonyNumber: 7,
    species: '서양종(이탈리안)',
    boxType: '단상(1층)',
    queenBirthDate: '2025-05-10',
    queenStatus: '정상확인',
    frameCount: 4,
    beeFrames: 3,
    broodFrames: 1,
    honeyFrames: 1,
    pollenFrames: 1,
    queenCellCount: 0,
    queenCellType: '없음',
    miteInfestationRate: 2.8,
    healthStatus: '약군',
    notes: '응애 기생률 2.8%로 주의 단계. 격리 및 방제 필요.',
    updatedAt: '2026-08-16',
  },
  {
    id: 'colony-8',
    colonyNumber: 8,
    species: '서양종(이탈리안)',
    boxType: '단상(1층)',
    queenBirthDate: '2026-08-05',
    queenStatus: '신여왕산란',
    frameCount: 4,
    beeFrames: 4,
    broodFrames: 2,
    honeyFrames: 1,
    pollenFrames: 1,
    queenCellCount: 0,
    queenCellType: '없음',
    miteInfestationRate: 0.2,
    healthStatus: '건강강군',
    notes: '인공 육성 1호 신여왕 교미 성공 및 정상 산란 개시.',
    updatedAt: '2026-08-19',
  },
];

export const INITIAL_INSPECTIONS: InspectionRecord[] = [
  {
    id: 'insp-101',
    colonyId: 'colony-2',
    colonyNumber: 2,
    date: '2026-08-19',
    time: '10:30',
    inspectionType: '전면내검',
    temperature: 24,
    weather: '맑음',
    frameCount: 10,
    beeFrames: 9,
    broodFrames: 4,
    honeyFrames: 3,
    pollenFrames: 2,
    queenObserved: true,
    queenStatus: '정상확인',
    eggAndLarvaeState: '매우양호',
    cappedBroodState: '치밀양호',
    queenCellCount: 12,
    queenCellType: '분봉왕대(하단다수)',
    symptoms: {
      chalkbroodMummies: false,
      crawlingDeformedBees: false,
      deadBeesAtEntrance: false,
      dysenterySpots: false,
      queenlessnessHum: false,
      robbingActivity: false,
      excessiveDroneBrood: true,
    },
    actionsTaken: ['분봉왕대 12개 전량 적출', '신규 소초광 2장 투입', '소문 확대 환기 조치'],
    notes: '분봉열이 강하게 일어남. 소초광 투입으로 산란 공간 확보함.',
    ruleAlertsTriggered: ['RULE-022: 분봉열 발생 경보 (비상)'],
  },
  {
    id: 'insp-101-prev',
    colonyId: 'colony-2',
    colonyNumber: 2,
    date: '2026-08-12',
    time: '11:00',
    inspectionType: '전면내검',
    temperature: 25,
    weather: '맑음',
    frameCount: 9,
    beeFrames: 8,
    broodFrames: 4,
    honeyFrames: 3,
    pollenFrames: 2,
    queenObserved: true,
    queenStatus: '정상확인',
    eggAndLarvaeState: '매우양호',
    cappedBroodState: '치밀양호',
    queenCellCount: 2,
    queenCellType: '자연왕대',
    symptoms: {
      chalkbroodMummies: false,
      crawlingDeformedBees: false,
      deadBeesAtEntrance: false,
      dysenterySpots: false,
      queenlessnessHum: false,
      robbingActivity: false,
      excessiveDroneBrood: false,
    },
    actionsTaken: ['소초광 1매 증소', '왕대 초기 적출'],
    notes: '군세 급격히 팽창 중. 환기창 개방.',
  },
  {
    id: 'insp-102',
    colonyId: 'colony-3',
    colonyNumber: 3,
    date: '2026-08-17',
    time: '14:15',
    inspectionType: '전면내검',
    temperature: 26,
    weather: '구름조금',
    frameCount: 6,
    beeFrames: 4,
    broodFrames: 1,
    honeyFrames: 2,
    pollenFrames: 1,
    queenObserved: false,
    queenStatus: '망실의심',
    eggAndLarvaeState: '산란없음',
    cappedBroodState: '미약',
    queenCellCount: 3,
    queenCellType: '변성왕대(일벌방확대)',
    symptoms: {
      chalkbroodMummies: false,
      crawlingDeformedBees: false,
      deadBeesAtEntrance: false,
      dysenterySpots: false,
      queenlessnessHum: true,
      robbingActivity: false,
      excessiveDroneBrood: false,
    },
    actionsTaken: ['소문 관찰', '변성왕대 1개 선별 보존', '신여왕 유입 준비'],
    notes: '여왕 망실로 소문 앞 벌들이 날개를 떨며 소란음 발생.',
    ruleAlertsTriggered: ['RULE-022: 여왕벌 망실 변성왕대 감지'],
  },
  {
    id: 'insp-103',
    colonyId: 'colony-1',
    colonyNumber: 1,
    date: '2026-08-18',
    time: '09:40',
    inspectionType: '전면내검',
    temperature: 23,
    weather: '맑음',
    frameCount: 10,
    beeFrames: 10,
    broodFrames: 5,
    honeyFrames: 3,
    pollenFrames: 2,
    queenObserved: true,
    queenStatus: '정상확인',
    eggAndLarvaeState: '매우양호',
    cappedBroodState: '치밀양호',
    queenCellCount: 0,
    queenCellType: '없음',
    symptoms: {
      chalkbroodMummies: false,
      crawlingDeformedBees: false,
      deadBeesAtEntrance: false,
      dysenterySpots: false,
      queenlessnessHum: false,
      robbingActivity: false,
      excessiveDroneBrood: false,
    },
    actionsTaken: ['2층 계상 저밀소비 검사', '화분떡 보충'],
    notes: '10매 만상군. 산란과 채밀 상태 최상.',
  },
  {
    id: 'insp-104',
    colonyId: 'colony-4',
    colonyNumber: 4,
    date: '2026-08-19',
    time: '11:20',
    inspectionType: '전면내검',
    temperature: 24,
    weather: '맑음',
    frameCount: 7,
    beeFrames: 7,
    broodFrames: 4,
    honeyFrames: 2,
    pollenFrames: 1,
    queenObserved: true,
    queenStatus: '정상확인',
    eggAndLarvaeState: '매우양호',
    cappedBroodState: '치밀양호',
    queenCellCount: 0,
    queenCellType: '없음',
    symptoms: {
      chalkbroodMummies: false,
      crawlingDeformedBees: false,
      deadBeesAtEntrance: false,
      dysenterySpots: false,
      queenlessnessHum: false,
      robbingActivity: false,
      excessiveDroneBrood: false,
    },
    actionsTaken: ['다음 주 계상 올리기 사전 준비', '소초광 1매 교체'],
    notes: '번데기판 4장으로 왕성함. 군세 팽창 중.',
  },
  {
    id: 'insp-105',
    colonyId: 'colony-5',
    colonyNumber: 5,
    date: '2026-08-18',
    time: '15:00',
    inspectionType: '부분내검',
    temperature: 25,
    weather: '맑음',
    frameCount: 6,
    beeFrames: 5,
    broodFrames: 2,
    honeyFrames: 2,
    pollenFrames: 1,
    queenObserved: true,
    queenStatus: '정상확인',
    eggAndLarvaeState: '양호',
    cappedBroodState: '치밀양호',
    queenCellCount: 2,
    queenCellType: '갱신왕대(1~2개)',
    symptoms: {
      chalkbroodMummies: false,
      crawlingDeformedBees: false,
      deadBeesAtEntrance: false,
      dysenterySpots: false,
      queenlessnessHum: false,
      robbingActivity: false,
      excessiveDroneBrood: false,
    },
    actionsTaken: ['자연 갱신왕대 2개 보존', '사양수 소량 공급'],
    notes: '소비 중앙에 자연 갱신왕대 형성. 자연 여왕 교체 관찰 중.',
  },
  {
    id: 'insp-106',
    colonyId: 'colony-7',
    colonyNumber: 7,
    date: '2026-08-16',
    time: '16:10',
    inspectionType: '전면내검',
    temperature: 22,
    weather: '흐림',
    frameCount: 4,
    beeFrames: 3,
    broodFrames: 1,
    honeyFrames: 1,
    pollenFrames: 1,
    queenObserved: true,
    queenStatus: '정상확인',
    eggAndLarvaeState: '산란적음',
    cappedBroodState: '미약',
    queenCellCount: 0,
    queenCellType: '없음',
    symptoms: {
      chalkbroodMummies: false,
      crawlingDeformedBees: true,
      deadBeesAtEntrance: false,
      dysenterySpots: false,
      queenlessnessHum: false,
      robbingActivity: false,
      excessiveDroneBrood: false,
    },
    actionsTaken: ['소비 1매 축소 압축', '개미산 패드 1매 투여'],
    notes: '응애 기생률 2.8%로 날개불구벌 소수 발견. 긴급 방제 조치.',
    ruleAlertsTriggered: ['RULE-008: 응애 기생률 주의 단계'],
  },
];

export const INITIAL_TREATMENTS: TreatmentRecord[] = [
  {
    id: 'treat-1',
    colonyId: '전체봉군',
    date: '2026-02-28',
    type: '응애방제',
    chemicalCategory: '개미산(유기산)',
    details: '봄철 1차 응애 방제: 60% 개미산 기화기 봉군당 1회 투여',
    operator: '대표 양봉가',
    cost: 45000,
    repeatCountNotice: '봄철 1회차 완료 (저항성 방지)',
  },
  {
    id: 'treat-2',
    colonyId: '전체봉군',
    date: '2026-03-10',
    type: '대용화분급여',
    chemicalCategory: '기타',
    details: '고단백 대용화분떡 봉군당 500g 1차 급여',
    operator: '대표 양봉가',
    cost: 80000,
  },
  {
    id: 'treat-3',
    colonyId: 'colony-2',
    date: '2026-08-19',
    type: '소초광투입',
    chemicalCategory: '기타',
    details: '분봉열 해소를 위한 신형 소초광 2매 증소',
    operator: '대표 양봉가',
  },
];

export const INITIAL_QUEEN_BATCHES: QueenRearingBatch[] = [
  {
    id: 'queen-batch-1',
    batchName: '2026-1기 고능률 이탈리안 여왕벌 육성',
    sourceQueenColony: 1,
    cellBuilderColony: 4,
    matingNucCount: 10,
    startDate: '2026-08-01',
    currentDay: 18,
    status: '산란개시',
    steps: generateQueenRearingSteps('2026-08-01'),
  },
];

export const INITIAL_HARVESTS: HarvestRecord[] = [
  {
    id: 'harv-1',
    date: '2026-04-25',
    honeyType: '화분(비폴렌)',
    quantityKg: 45,
    bottlesCount: 45,
    participatingColonies: 6,
    averageYieldPerColony: 7.5,
    brix: 78.5,
    moisturePercent: 19.5,
    colorName: '황금색(Golden)',
    qualityGrade: '1등급(우수)',
    notes: '도토리 및 유채 봄철 1차 생화분 수확',
  },
  {
    id: 'harv-2',
    date: '2026-05-12',
    honeyType: '아까시꿀',
    quantityKg: 180,
    bottlesCount: 75,
    participatingColonies: 8,
    averageYieldPerColony: 22.5,
    brix: 81.6,
    moisturePercent: 17.8,
    colorName: '수백색(Water White)',
    qualityGrade: '1+등급(프리미엄)',
    notes: '남부권 아까시 1차 만개 채밀. 당도 81.6°Bx 프리미엄 완숙꿀',
  },
  {
    id: 'harv-3',
    date: '2026-05-24',
    honeyType: '아까시꿀',
    quantityKg: 240,
    bottlesCount: 100,
    participatingColonies: 8,
    averageYieldPerColony: 30.0,
    brix: 82.2,
    moisturePercent: 17.2,
    colorName: '수백색(Water White)',
    qualityGrade: '1+등급(프리미엄)',
    notes: '아까시 2차 완숙꿀 정리 채밀. 탄소동위원소비 -23.5‰ 최상급',
  },
  {
    id: 'harv-4',
    date: '2026-06-18',
    honeyType: '밤꿀',
    quantityKg: 160,
    bottlesCount: 66,
    participatingColonies: 7,
    averageYieldPerColony: 22.8,
    brix: 80.4,
    moisturePercent: 18.2,
    colorName: '암갈색(Dark Amber)',
    qualityGrade: '1+등급(프리미엄)',
    notes: '지리산 인근 밤나무 개화기 고농축 밤꿀 수확 (항균·폴리페놀 풍부)',
  },
  {
    id: 'harv-5',
    date: '2026-07-15',
    honeyType: '잡화꿀',
    quantityKg: 110,
    bottlesCount: 45,
    participatingColonies: 7,
    averageYieldPerColony: 15.7,
    brix: 79.2,
    moisturePercent: 19.1,
    colorName: '호박색(Amber)',
    qualityGrade: '1등급(우수)',
    notes: '야생화 및 피나무 꿀 여름 채밀. 진한 꽃향과 밸런스 우수',
  },
  {
    id: 'harv-6',
    date: '2026-08-10',
    honeyType: '화분(비폴렌)',
    quantityKg: 35,
    bottlesCount: 35,
    participatingColonies: 6,
    averageYieldPerColony: 5.8,
    brix: 78.0,
    moisturePercent: 19.8,
    colorName: '담황색(Extra Light Amber)',
    qualityGrade: '1등급(우수)',
    notes: '가을 다래순 및 들깨 화분 채집',
  },
];

export class StorageManager {
  static getApiary(): Apiary {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.APIARY);
      if (!raw || raw === 'undefined' || raw === 'null') return { ...DEFAULT_APIARY };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_APIARY };
      return {
        ...DEFAULT_APIARY,
        ...parsed,
        region: parsed.region || DEFAULT_APIARY.region || 'southern',
        name: parsed.name || DEFAULT_APIARY.name,
        location: parsed.location || DEFAULT_APIARY.location,
        primaryNectarSource: parsed.primaryNectarSource || DEFAULT_APIARY.primaryNectarSource,
        estimatedBloomDate: parsed.estimatedBloomDate || DEFAULT_APIARY.estimatedBloomDate || '2026-05-10',
        totalColonies: parsed.totalColonies ?? DEFAULT_APIARY.totalColonies,
        weather: {
          ...DEFAULT_APIARY.weather,
          ...(parsed?.weather || {}),
          recent7Days: (parsed?.weather?.recent7Days && parsed.weather.recent7Days.length > 0)
            ? parsed.weather.recent7Days
            : DEFAULT_RECENT_7DAYS_WEATHER,
        },
      };
    } catch {
      return { ...DEFAULT_APIARY };
    }
  }

  static saveApiary(apiary: Apiary) {
    if (apiary) {
      localStorage.setItem(STORAGE_KEYS.APIARY, JSON.stringify(apiary));
    }
  }

  static getColonies(): Colony[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.COLONIES);
      if (!raw || raw === 'undefined' || raw === 'null') return INITIAL_COLONIES;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_COLONIES;
    } catch {
      return INITIAL_COLONIES;
    }
  }

  static saveColonies(colonies: Colony[]) {
    if (colonies) {
      localStorage.setItem(STORAGE_KEYS.COLONIES, JSON.stringify(colonies));
    }
  }

  static getInspections(): InspectionRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.INSPECTIONS);
      if (!raw || raw === 'undefined' || raw === 'null') return INITIAL_INSPECTIONS;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : INITIAL_INSPECTIONS;
    } catch {
      return INITIAL_INSPECTIONS;
    }
  }

  static saveInspections(inspections: InspectionRecord[]) {
    if (inspections) {
      localStorage.setItem(STORAGE_KEYS.INSPECTIONS, JSON.stringify(inspections));
    }
  }

  static addInspection(record: InspectionRecord): InspectionRecord[] {
    const list = this.getInspections();
    const updated = [record, ...list];
    this.saveInspections(updated);

    // Also update target colony's latest parameters
    const colonies = this.getColonies();
    const idx = colonies.findIndex((c) => c.colonyNumber === record.colonyNumber);
    if (idx !== -1) {
      colonies[idx] = {
        ...colonies[idx],
        frameCount: record.frameCount,
        beeFrames: record.beeFrames,
        broodFrames: record.broodFrames,
        honeyFrames: record.honeyFrames,
        queenStatus: record.queenStatus,
        queenCellCount: record.queenCellCount,
        queenCellType: record.queenCellType,
        updatedAt: record.date,
      };
      this.saveColonies(colonies);
    }

    return updated;
  }

  static getTreatments(): TreatmentRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TREATMENTS);
      if (!raw || raw === 'undefined' || raw === 'null') return INITIAL_TREATMENTS;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : INITIAL_TREATMENTS;
    } catch {
      return INITIAL_TREATMENTS;
    }
  }

  static saveTreatments(treatments: TreatmentRecord[]) {
    if (treatments) {
      localStorage.setItem(STORAGE_KEYS.TREATMENTS, JSON.stringify(treatments));
    }
  }

  static getQueenBatches(): QueenRearingBatch[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.QUEEN_BATCHES);
      if (!raw || raw === 'undefined' || raw === 'null') return INITIAL_QUEEN_BATCHES;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : INITIAL_QUEEN_BATCHES;
    } catch {
      return INITIAL_QUEEN_BATCHES;
    }
  }

  static saveQueenBatches(batches: QueenRearingBatch[]) {
    if (batches) {
      localStorage.setItem(STORAGE_KEYS.QUEEN_BATCHES, JSON.stringify(batches));
    }
  }

  static getReverseTasks(): ReverseCalendarTask[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.REVERSE_TASKS);
      if (raw && raw !== 'undefined' && raw !== 'null') {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const apiary = this.getApiary();
      const tasks = generateReverseCalendar(apiary?.estimatedBloomDate || '2026-05-10', apiary?.region || 'southern');
      this.saveReverseTasks(tasks);
      return tasks;
    } catch {
      return generateReverseCalendar(DEFAULT_APIARY.estimatedBloomDate, DEFAULT_APIARY.region);
    }
  }

  static saveReverseTasks(tasks: ReverseCalendarTask[]) {
    if (tasks) {
      localStorage.setItem(STORAGE_KEYS.REVERSE_TASKS, JSON.stringify(tasks));
    }
  }

  static getHarvests(): HarvestRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HARVESTS);
      if (!raw || raw === 'undefined' || raw === 'null') return INITIAL_HARVESTS;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : INITIAL_HARVESTS;
    } catch {
      return INITIAL_HARVESTS;
    }
  }

  static saveHarvests(harvests: HarvestRecord[]) {
    if (harvests) {
      localStorage.setItem(STORAGE_KEYS.HARVESTS, JSON.stringify(harvests));
    }
  }

  static getLinkedSpreadsheet(): { id: string | null; url: string | null } {
    return {
      id: localStorage.getItem(STORAGE_KEYS.SPREADSHEET_ID),
      url: localStorage.getItem(STORAGE_KEYS.SPREADSHEET_URL),
    };
  }

  static saveLinkedSpreadsheet(id: string, url: string) {
    localStorage.setItem(STORAGE_KEYS.SPREADSHEET_ID, id);
    localStorage.setItem(STORAGE_KEYS.SPREADSHEET_URL, url);
  }
}

export const loadApiary = () => StorageManager.getApiary();
export const saveApiary = (apiary: Apiary) => StorageManager.saveApiary(apiary);

export const loadColonies = () => StorageManager.getColonies();
export const saveColonies = (colonies: Colony[]) => StorageManager.saveColonies(colonies);

export const loadInspections = () => StorageManager.getInspections();
export const saveInspections = (inspections: InspectionRecord[]) => StorageManager.saveInspections(inspections);

export const loadTreatments = () => StorageManager.getTreatments();
export const saveTreatments = (treatments: TreatmentRecord[]) => StorageManager.saveTreatments(treatments);

export const loadQueenBatches = () => StorageManager.getQueenBatches();
export const saveQueenBatches = (batches: QueenRearingBatch[]) => StorageManager.saveQueenBatches(batches);

export const loadHarvests = () => StorageManager.getHarvests();
export const saveHarvests = (harvests: HarvestRecord[]) => StorageManager.saveHarvests(harvests);

export const loadTasks = () => StorageManager.getReverseTasks();
export const saveTasks = (tasks: ReverseCalendarTask[]) => StorageManager.saveReverseTasks(tasks);

export const loadLinkedSpreadsheetId = () => StorageManager.getLinkedSpreadsheet().id;
export const saveLinkedSpreadsheetId = (id: string) => localStorage.setItem(STORAGE_KEYS.SPREADSHEET_ID, id);

export const loadLinkedSpreadsheetUrl = () => StorageManager.getLinkedSpreadsheet().url;
export const saveLinkedSpreadsheetUrl = (url: string) => localStorage.setItem(STORAGE_KEYS.SPREADSHEET_URL, url);
