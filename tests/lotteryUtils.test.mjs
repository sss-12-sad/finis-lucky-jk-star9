import { describe, expect, test } from 'bun:test';
import { checkBetLimit, resolvePairedBetAmount } from '../src/utils/lotteryUtils.ts';

describe('paired two-digit bet amount', () => {
  test('uses the 2ตัวบน amount for 2ตัวล่าง only when selected', () => {
    expect(resolvePairedBetAmount(50, 20, true)).toBe(50);
    expect(resolvePairedBetAmount(50, 20, false)).toBe(20);
  });
});

describe('three-digit tod limit grouping', () => {
  test('combines all permutations of one digit set and keeps a different set separate', () => {
    const currentBets = ['456', '465', '546', '564', '645', '654'].map((numbers, index) => ({
      id: String(index),
      customerName: 'Test',
      betType: '3ตัวโต๊ด',
      numbers,
      amount: 5,
      timestamp: 0,
    }));
    currentBets.push({
      id: 'other',
      customerName: 'Test',
      betType: '3ตัวโต๊ด',
      numbers: '123',
      amount: 100,
      timestamp: 0,
    });

    const result = checkBetLimit(
      currentBets,
      { numbers: '564', betType: '3ตัวโต๊ด', amount: 70 },
      {},
      { '3ตัวโต๊ด': 100 },
    );

    expect(result.currentTotal).toBe(100);
    expect(result.exceeded).toBe(false);

    const nextResult = checkBetLimit(
      [...currentBets, {
        id: 'new',
        customerName: 'Test',
        betType: '3ตัวโต๊ด',
        numbers: '564',
        amount: 70,
        timestamp: 1,
      }],
      { numbers: '654', betType: '3ตัวโต๊ด', amount: 1 },
      {},
      { '3ตัวโต๊ด': 100 },
    );

    expect(nextResult.currentTotal).toBe(101);
    expect(nextResult.exceeded).toBe(true);
  });
});