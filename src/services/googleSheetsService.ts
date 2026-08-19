import { Colony, HarvestRecord, InspectionRecord, MiteTestResult, QueenRearingBatch, TreatmentRecord } from '../types/beekeeping';

export interface BeekeepingSyncPayload {
  colonies: Colony[];
  inspections: InspectionRecord[];
  treatments: TreatmentRecord[];
  queenBatches: QueenRearingBatch[];
  harvests: HarvestRecord[];
}

export const SHEETS_CONFIG = {
  COLONIES_SHEET: 'RDA_표7_봉군대장',
  INSPECTIONS_SHEET: 'RDA_표6_8_내검일지',
  TREATMENTS_SHEET: '방제및처치이력',
  QUEEN_REARING_SHEET: '여왕벌16일육성',
  HARVEST_SHEET: '채밀및수확',
};

/**
 * Creates a brand new standard Beekeeping Google Spreadsheet formatted to RDA standards.
 */
export async function createBeekeepingSpreadsheet(accessToken: string, title: string = '스마트 양봉 경영 데이터베이스 (RDA 표준)'): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  const body = {
    properties: {
      title,
    },
    sheets: [
      { properties: { title: SHEETS_CONFIG.COLONIES_SHEET, gridProperties: { frozenRowCount: 1 } } },
      { properties: { title: SHEETS_CONFIG.INSPECTIONS_SHEET, gridProperties: { frozenRowCount: 1 } } },
      { properties: { title: SHEETS_CONFIG.TREATMENTS_SHEET, gridProperties: { frozenRowCount: 1 } } },
      { properties: { title: SHEETS_CONFIG.QUEEN_REARING_SHEET, gridProperties: { frozenRowCount: 1 } } },
      { properties: { title: SHEETS_CONFIG.HARVEST_SHEET, gridProperties: { frozenRowCount: 1 } } },
    ],
  };

  const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errData = await res.json();
    throw new Error(`Google Sheets 생성 실패: ${errData.error?.message || res.statusText}`);
  }

  const data = await res.json();
  const spreadsheetId = data.spreadsheetId;
  const spreadsheetUrl = data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // Write column headers
  await writeInitialHeaders(accessToken, spreadsheetId);

  return { spreadsheetId, spreadsheetUrl };
}

/**
 * Writes standard RDA column headers to all sheets.
 */
export async function writeInitialHeaders(accessToken: string, spreadsheetId: string) {
  const valueRanges = [
    {
      range: `${SHEETS_CONFIG.COLONIES_SHEET}!A1:K1`,
      values: [
        ['벌통번호', '품종', '벌통형태(단상/계상)', '소비수(장)', '착봉수(매)', '육아번데기판', '저밀소비', '여왕벌상태', '왕대발생', '봉군건강상태', '최근점검일'],
      ],
    },
    {
      range: `${SHEETS_CONFIG.INSPECTIONS_SHEET}!A1:M1`,
      values: [
        ['내검일자', '내검시각', '벌통번호', '검사유형', '기온(℃)', '날씨', '소비/착봉수', '산란/번데기상태', '여왕확인', '왕대유형/수', '이상징후(병해)', '현장조치사항', '메모/음성기록'],
      ],
    },
    {
      range: `${SHEETS_CONFIG.TREATMENTS_SHEET}!A1:H1`,
      values: [
        ['처치일자', '벌통번호', '처치유형', '약제/성분계열', '상세내용', '작업자', '비용(원)', '연속사용경고'],
      ],
    },
    {
      range: `${SHEETS_CONFIG.QUEEN_REARING_SHEET}!A1:H1`,
      values: [
        ['배치명', '모군번호', '육성군번호', '이충일자', '현재단계', '교미예상일', '산란확인여부', '진행상태'],
      ],
    },
    {
      range: `${SHEETS_CONFIG.HARVEST_SHEET}!A1:G1`,
      values: [
        ['채밀일자', '수확품목', '총수확량(kg)', '환산병수(2.4kg병)', '참여봉군수', '군당평균채밀량(kg)', '비고'],
      ],
    },
  ];

  await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: valueRanges,
    }),
  });
}

/**
 * Full two-way sync: Push all local datasets to the linked Google Sheets.
 */
export async function syncAllToSpreadsheet(accessToken: string, spreadsheetId: string, payload: BeekeepingSyncPayload) {
  const colonyRows = payload.colonies.map((c) => [
    c.colonyNumber,
    c.species,
    c.boxType,
    c.frameCount,
    c.beeFrames,
    c.broodFrames,
    c.honeyFrames,
    c.queenStatus,
    `${c.queenCellType} (${c.queenCellCount}개)`,
    c.healthStatus,
    c.updatedAt,
  ]);

  const inspectionRows = payload.inspections.map((i) => [
    i.date,
    i.time,
    i.colonyNumber,
    i.inspectionType,
    i.temperature,
    i.weather,
    `${i.frameCount}장 / ${i.beeFrames}매`,
    `산란:${i.eggAndLarvaeState}, 봉개:${i.cappedBroodState}`,
    i.queenStatus,
    `${i.queenCellType} (${i.queenCellCount}개)`,
    formatSymptoms(i.symptoms),
    i.actionsTaken.join(', '),
    i.notes || i.voiceTranscript || '',
  ]);

  const treatmentRows = payload.treatments.map((t) => [
    t.date,
    t.colonyId || '전체봉군',
    t.type,
    t.chemicalCategory || '일반',
    t.details,
    t.operator,
    t.cost || 0,
    t.repeatCountNotice || '정상',
  ]);

  const queenRows = payload.queenBatches.map((q) => [
    q.batchName,
    q.sourceQueenColony,
    q.cellBuilderColony,
    q.startDate,
    `Day ${q.currentDay} (${q.steps.find((s) => s.day === q.currentDay)?.title || '진행중'})`,
    q.steps.find((s) => s.day === 16)?.actionDate || '-',
    q.status === '산란개시' ? '완료' : '대기',
    q.status,
  ]);

  const harvestRows = payload.harvests.map((h) => [
    h.date,
    h.honeyType,
    h.quantityKg,
    h.bottlesCount,
    h.participatingColonies,
    h.averageYieldPerColony,
    h.notes || '',
  ]);

  const valueRanges = [
    { range: `${SHEETS_CONFIG.COLONIES_SHEET}!A2:K${Math.max(2, colonyRows.length + 1)}`, values: colonyRows.length ? colonyRows : [['-']] },
    { range: `${SHEETS_CONFIG.INSPECTIONS_SHEET}!A2:M${Math.max(2, inspectionRows.length + 1)}`, values: inspectionRows.length ? inspectionRows : [['-']] },
    { range: `${SHEETS_CONFIG.TREATMENTS_SHEET}!A2:H${Math.max(2, treatmentRows.length + 1)}`, values: treatmentRows.length ? treatmentRows : [['-']] },
    { range: `${SHEETS_CONFIG.QUEEN_REARING_SHEET}!A2:H${Math.max(2, queenRows.length + 1)}`, values: queenRows.length ? queenRows : [['-']] },
    { range: `${SHEETS_CONFIG.HARVEST_SHEET}!A2:G${Math.max(2, harvestRows.length + 1)}`, values: harvestRows.length ? harvestRows : [['-']] },
  ];

  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: valueRanges,
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Google Sheets 동기화 실패: ${err.error?.message || res.statusText}`);
  }

  return true;
}

/**
 * Appends a single new inspection record immediately to the connected spreadsheet.
 */
export async function appendInspectionToSheet(accessToken: string, spreadsheetId: string, record: InspectionRecord) {
  const row = [
    record.date,
    record.time,
    record.colonyNumber,
    record.inspectionType,
    record.temperature,
    record.weather,
    `${record.frameCount}장 / ${record.beeFrames}매`,
    `산란:${record.eggAndLarvaeState}, 봉개:${record.cappedBroodState}`,
    record.queenStatus,
    `${record.queenCellType} (${record.queenCellCount}개)`,
    formatSymptoms(record.symptoms),
    record.actionsTaken.join(', '),
    record.notes || record.voiceTranscript || '',
  ];

  await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${SHEETS_CONFIG.INSPECTIONS_SHEET}!A1:M1:append?valueInputOption=USER_ENTERED`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      values: [row],
    }),
  });
}

function formatSymptoms(s: InspectionRecord['symptoms']): string {
  const list: string[] = [];
  if (s.chalkbroodMummies) list.push('백묵병(미라)');
  if (s.crawlingDeformedBees) list.push('날개불구벌(응애)');
  if (s.deadBeesAtEntrance) list.push('소문앞폐사(기아)');
  if (s.dysenterySpots) list.push('설사배설흔(노제마)');
  if (s.queenlessnessHum) list.push('무왕소란음');
  if (s.robbingActivity) list.push('도봉발생');
  if (s.excessiveDroneBrood) list.push('수벌방과다');
  return list.length ? list.join(' / ') : '정상무결';
}
