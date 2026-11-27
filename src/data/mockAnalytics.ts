import { DateRangeKey, VolumeDataPoint, ProviderComparisonData } from '../types';

export const mock30DaysVolume: VolumeDataPoint[] = [
  { date: '2026-05-01', label: '01 May', volume: 48200000, successfulVolume: 45600000, count: 3820, successRate: 94.1 },
  { date: '2026-05-02', label: '02 May', volume: 51400000, successfulVolume: 48700000, count: 4010, successRate: 94.4 },
  { date: '2026-05-03', label: '03 May', volume: 46900000, successfulVolume: 44100000, count: 3690, successRate: 93.8 },
  { date: '2026-05-04', label: '04 May', volume: 53800000, successfulVolume: 51000000, count: 4190, successRate: 94.5 },
  { date: '2026-05-05', label: '05 May', volume: 58900000, successfulVolume: 55800000, count: 4520, successRate: 94.6 },
  { date: '2026-05-06', label: '06 May', volume: 55200000, successfulVolume: 52100000, count: 4280, successRate: 94.3 },
  { date: '2026-05-07', label: '07 May', volume: 61500000, successfulVolume: 58300000, count: 4790, successRate: 94.8 },
  { date: '2026-05-08', label: '08 May', volume: 59400000, successfulVolume: 56200000, count: 4610, successRate: 94.5 },
  { date: '2026-05-09', label: '09 May', volume: 63100000, successfulVolume: 59800000, count: 4920, successRate: 94.7 },
  { date: '2026-05-10', label: '10 May', volume: 57800000, successfulVolume: 54500000, count: 4450, successRate: 94.2 },
  { date: '2026-05-11', label: '11 May', volume: 60200000, successfulVolume: 56900000, count: 4680, successRate: 94.5 },
  { date: '2026-05-12', label: '12 May', volume: 64800000, successfulVolume: 61300000, count: 5040, successRate: 94.6 },
  { date: '2026-05-13', label: '13 May', volume: 67200000, successfulVolume: 63700000, count: 5210, successRate: 94.8 },
  { date: '2026-05-14', label: '14 May', volume: 72500000, successfulVolume: 68900000, count: 5640, successRate: 95.0 },
  { date: '2026-05-15', label: '15 May', volume: 69800000, successfulVolume: 66100000, count: 5410, successRate: 94.7 },
  { date: '2026-05-16', label: '16 May', volume: 74900000, successfulVolume: 71100000, count: 5830, successRate: 94.9 },
  { date: '2026-05-17', label: '17 May', volume: 71300000, successfulVolume: 67500000, count: 5520, successRate: 94.6 },
  { date: '2026-05-18', label: '18 May', volume: 76800000, successfulVolume: 72900000, count: 5980, successRate: 94.9 },
];

export const mock7DaysVolume: VolumeDataPoint[] = mock30DaysVolume.slice(-7);

export const mockTodayHourlyVolume: VolumeDataPoint[] = [
  { date: '2026-05-18T02:00:00Z', label: '02:00', volume: 4200000, successfulVolume: 3980000, count: 340, successRate: 94.7 },
  { date: '2026-05-18T06:00:00Z', label: '06:00', volume: 7800000, successfulVolume: 7360000, count: 610, successRate: 94.3 },
  { date: '2026-05-18T10:00:00Z', label: '10:00', volume: 18400000, successfulVolume: 17480000, count: 1420, successRate: 95.0 },
  { date: '2026-05-18T14:00:00Z', label: '14:00', volume: 22900000, successfulVolume: 21710000, count: 1790, successRate: 94.8 },
  { date: '2026-05-18T18:00:00Z', label: '18:00', volume: 23500000, successfulVolume: 22370000, count: 1820, successRate: 95.1 },
];

export const mockProviderComparisons: ProviderComparisonData[] = [
  {
    provider: 'PSP A',
    pspCode: 'A',
    volume: 684315000,
    successRate: 96.31,
    txCount: 45621,
    avgLatency: 320,
    feePct: 1.5,
  },
  {
    provider: 'PSP B',
    pspCode: 'B',
    volume: 469305000,
    successRate: 93.24,
    txCount: 31287,
    avgLatency: 362,
    feePct: 1.0,
  },
  {
    provider: 'PSP C',
    pspCode: 'C',
    volume: 412470000,
    successRate: 91.18,
    txCount: 22915,
    avgLatency: 410,
    feePct: 1.8,
  },
  {
    provider: 'PSP D',
    pspCode: 'D',
    volume: 191808000,
    successRate: 89.02,
    txCount: 15984,
    avgLatency: 478,
    feePct: 1.2,
  },
];

export const mockStatusDistribution = [
  { name: 'Succeeded', value: 122066, percentage: 94.62, color: '#109E6C' },
  { name: 'Failed', value: 6850, percentage: 5.31, color: '#EF4444' },
  { name: 'Pending Hold', value: 94, percentage: 0.07, color: '#D97706' },
];

export const mockChannelDistribution = [
  { channel: 'Card (3DS2 / Tokenized)', volume: 824500000, share: 46.9 },
  { channel: 'NIP Bank Transfer', volume: 615200000, share: 35.0 },
  { channel: 'Cross-Border FX (GBP/USD)', volume: 210800000, share: 12.0 },
  { channel: 'USSD Telecom Switch', volume: 107398000, share: 6.1 },
];

export function getVolumeDataForRange(range: DateRangeKey): VolumeDataPoint[] {
  switch (range) {
    case 'today':
      return mockTodayHourlyVolume;
    case '7d':
      return mock7DaysVolume;
    case '30d':
    case 'custom':
    default:
      return mock30DaysVolume;
  }
}

export function getKpisForRange(range: DateRangeKey) {
  switch (range) {
    case 'today':
      return {
        totalVolume: 76800000,
        volumeTrend: '+11.4%',
        totalPayments: 19420,
        successfulTx: 18412,
        routedPayments: 17390,
        fallbackTriggered: 2640,
        avgLatencyMs: 372,
        latencyTrend: '16.1%',
        txTrend: '+9.2%',
        successRate: 94.81,
        rateTrend: '+2.4%',
        avgTxValue: 3954,
      };
    case '7d':
      return {
        totalVolume: 1757898000,
        volumeTrend: '+12.4%',
        totalPayments: 128916,
        successfulTx: 122066,
        routedPayments: 114807,
        fallbackTriggered: 18726,
        avgLatencyMs: 385,
        latencyTrend: '15.3%',
        txTrend: '+11.1%',
        successRate: 94.62,
        rateTrend: '+3.7%',
        avgTxValue: 13636,
      };
    case '30d':
    case 'custom':
    default:
      return {
        totalVolume: 6842100000,
        volumeTrend: '+18.2%',
        totalPayments: 492410,
        successfulTx: 465820,
        routedPayments: 441900,
        fallbackTriggered: 64120,
        avgLatencyMs: 391,
        latencyTrend: '12.8%',
        txTrend: '+14.6%',
        successRate: 94.60,
        rateTrend: '+3.9%',
        avgTxValue: 13895,
      };
  }
}
