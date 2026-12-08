
import { LotteryBet, LotteryResult, WinningBet, BetRate, SpecialBetRate, ReservedNumbers } from '@/types/lottery';

/** Parse a money input consistently across preview, validation, and submit. */
export function parseBetAmount(value: string | number): number | null {
  const parsed = typeof value === 'number' ? value : parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

// สร้างเลขโต๊ด 6 รูปแบบ
export function generateTodCombinations(numbers: string): string[] {
  if (numbers.length !== 3) return [];
  
  const digits = numbers.split('');
  const combinations = new Set<string>();
  
  // สร้างการเรียงสับเปลี่ยน 3! = 6 แบบ
  const permutations = [
    [0, 1, 2], [0, 2, 1], [1, 0, 2],
    [1, 2, 0], [2, 0, 1], [2, 1, 0]
  ];
  
  permutations.forEach(perm => {
    const combo = perm.map(i => digits[i]).join('');
    combinations.add(combo);
  });
  
  return Array.from(combinations);
}

// ตรวจสอบการชนะรางวัล
export function checkWinningBets(
  bets: LotteryBet[], 
  result: LotteryResult, 
  rates: BetRate,
  specialRates: SpecialBetRate,
  reservedNumbers?: ReservedNumbers,
  reservedNumbersTimestamp?: number
): WinningBet[] {
  const winningBets: WinningBet[] = [];
  
  bets.forEach(bet => {
    let isWin = false;
    let actualNumbers: string[] = [];
    
    switch (bet.betType) {
      case '3ตัวเต็ง':
        // ตรงกับเลขท้าย 3 ตัวของรางวัลที่ 1
        if (bet.numbers === result.firstPrize.slice(-3)) {
          isWin = true;
          actualNumbers = [bet.numbers];
        }
        break;
        
      case '3ตัวโต๊ด': {
        // สร้างเลขโต๊ดและเช็คว่าตรงกับรางวัลที่ 1 หรือไม่
        const todCombinations = generateTodCombinations(bet.numbers);
        const winningCombo = todCombinations.find(combo => 
          combo === result.firstPrize.slice(-3)
        );
        if (winningCombo) {
          isWin = true;
          actualNumbers = todCombinations;
        }
        break;
      }
        
      case '2ตัวบน':
        // ตรงกับเลขท้าย 2 ตัวของรางวัลที่ 1
        if (bet.numbers === result.firstPrize.slice(-2)) {
          isWin = true;
          actualNumbers = [bet.numbers];
        }
        break;
        
      case '2ตัวล่าง':
        // ตรงกับเลขท้าย 2 ตัว (ไม่ใช่รางวัลที่ 1)
        if (bet.numbers === result.lastTwoDigits) {
          isWin = true;
          actualNumbers = [bet.numbers];
        }
        break;
    }
    
    if (isWin) {
      // ใช้อัตราปกติหรือพิเศษ
      const currentRates = bet.isSpecialRate ? specialRates : rates;
      
      // ตรวจสอบว่าเป็นเลขอั้นหรือไม่
      const isReservedNumber = reservedNumbers?.[bet.betType]?.[bet.numbers];
      
      // หลักการคำนวณรางวัล:
      // 1. หากติ๊ก "ก่อนออกเลขอั้น" จะได้รางวัลเต็ม (ไม่ลดอัตรา)
      // 2. หากไม่ติ๊ก และเป็นเลขอั้น จะลดอัตราตามที่กำหนด
      let winAmount = bet.amount * currentRates[bet.betType];
      
      // ตรวจสอบว่าเป็นการแทง "ก่อนออกเลขอั้น" หรือไม่
      const isPreReservedBet = bet.isPreReservedNumber === true;
      
      if (isReservedNumber && !isPreReservedBet) {
        // ถ้าเป็นเลขอั้น และไม่ได้ติ๊ก "ก่อนออกเลขอั้น" ให้ลดอัตราจ่าย
        winAmount = (bet.amount * currentRates[bet.betType] * isReservedNumber) / 100;
      }
      // หากติ๊ก "ก่อนออกเลขอั้น" จะได้รางวัลเต็ม (winAmount คงเดิม)
      
      const winningBet: WinningBet = {
        ...bet,
        winAmount,
        actualNumbers
      };

      // เพิ่มข้อมูลสำหรับการแสดงผล
      if (isPreReservedBet) {
        winningBet.isPreReservedNumber = true;
      }
      
      winningBets.push(winningBet);
    }
  });
  
  return winningBets;
}

// คำนวณยอดสรุปต่อลูกค้า
export function calculateCustomerSummary(
  bets: LotteryBet[], 
  winningBets: WinningBet[]
) {
  const customerMap = new Map();
  
  // รวมข้อมูลการแทงตามลูกค้า
  bets.forEach(bet => {
    if (!customerMap.has(bet.customerName)) {
      customerMap.set(bet.customerName, {
        customerName: bet.customerName,
        bets: [],
        winnings: [],
        totalBet: 0,
        totalWin: 0,
        netResult: 0
      });
    }
    
    const customer = customerMap.get(bet.customerName);
    customer.bets.push(bet);
    customer.totalBet += bet.amount;
  });
  
  // เพิ่มข้อมูลการชนะ
  winningBets.forEach(winBet => {
    const customer = customerMap.get(winBet.customerName);
    if (customer) {
      customer.winnings.push(winBet);
      customer.totalWin += winBet.winAmount;
    }
  });
  
  // คำนวณผลสุทธิ
  customerMap.forEach(customer => {
    customer.netResult = customer.totalBet - customer.totalWin;
  });
  
  return Array.from(customerMap.values());
}

// เรียงเลขตามลำดับ (น้อยไปมาก)
export function sortBetsByNumber(bets: LotteryBet[]): LotteryBet[] {
  return bets.sort((a, b) => {
    // เรียงตามประเภทก่อน (3หลัก แล้วค่อย 2หลัก)
    const typeOrder = { '3ตัวเต็ง': 1, '3ตัวโต๊ด': 2, '2ตัวบน': 3, '2ตัวล่าง': 4 };
    const typeComparison = typeOrder[a.betType] - typeOrder[b.betType];
    
    if (typeComparison !== 0) {
      return typeComparison;
    }
    
    // ถ้าประเภทเท่ากัน ให้เรียงตามเลข (น้อยไปมาก)
    const numA = parseInt(a.numbers);
    const numB = parseInt(b.numbers);
    return numA - numB;
  });
}

// จัดกลุ่มการแทงตามประเภท
export function groupBetsByType(bets: LotteryBet[]): Record<string, LotteryBet[]> {
  return bets.reduce((groups, bet) => {
    if (!groups[bet.betType]) {
      groups[bet.betType] = [];
    }
    groups[bet.betType].push(bet);
    return groups;
  }, {} as Record<string, LotteryBet[]>);
}

// ตรวจสอบว่าเลขใดเป็นเลขอั้น
export function isReservedNumber(
  numbers: string,
  betType: string,
  reservedNumbers: ReservedNumbers
): { isReserved: boolean; payoutRate?: number } {
  const rate = reservedNumbers[betType as keyof ReservedNumbers]?.[numbers];
  return {
    isReserved: rate !== undefined,
    payoutRate: rate
  };
}

// ใช้ชุดเลขเดียวกันสำหรับเลขโต๊ดสามตัว โดยไม่สนลำดับที่พิมพ์
export function getBetNumberGroup(betType: string, numbers: string): string {
  // เลขตรง/เลขบน/เลขล่างต้องตรงตามลำดับเดิมเสมอ ห้ามรวมแบบโต๊ด
  return betType === '3ตัวโต๊ด' && numbers.length === 3
    ? numbers.split('').sort().join('')
    : numbers;
}

export function resolvePairedBetAmount(primaryAmount: number, secondaryAmount: number, usePrimaryAmount: boolean): number {
  return usePrimaryAmount ? primaryAmount : secondaryAmount;
}

export function checkBetLimit(
  currentBets: LotteryBet[],
  newBet: { numbers: string; betType: string; amount: number },
  limits: { [key: string]: number },
  globalLimits?: { [key: string]: number }
): { exceeded: boolean; currentTotal: number; limit: number; isGlobalLimit: boolean } {
  const numberGroup = getBetNumberGroup(newBet.betType, newBet.numbers);
  const specificLimits = Object.entries(limits)
    .filter(([limitKey]) => {
      const prefix = `${newBet.betType}-`;
      return limitKey.startsWith(prefix)
        && getBetNumberGroup(newBet.betType, limitKey.slice(prefix.length)) === numberGroup;
    })
    .map(([, amount]) => amount);
  // หากตั้งวงเงินหลายลำดับของชุดโต๊ดเดียวกัน ให้ใช้วงเงินที่ต่ำสุดเพื่อป้องกันการเลี่ยงเพดาน
  const specificLimit = specificLimits.length > 0 ? Math.min(...specificLimits) : undefined;
  const globalLimit = globalLimits?.[newBet.betType];
  
  // ใช้ขีดจำกัดเฉพาะก่อน หากไม่มีค่อยใช้ global
  const limit = specificLimit ?? globalLimit ?? Infinity;
  const isGlobalLimit = specificLimit === undefined && globalLimit !== undefined;
  
  // คำนวณยอดปัจจุบัน โดยแยกกลุ่มตามชุดตัวเลขสำหรับ 3ตัวโต๊ด
  const currentTotal = currentBets
    .filter(bet => bet.betType === newBet.betType && getBetNumberGroup(bet.betType, bet.numbers) === numberGroup)
    .reduce((sum, bet) => sum + bet.amount, 0);
  
  const newTotal = currentTotal + newBet.amount;
  
  return {
    exceeded: newTotal > limit,
    currentTotal: newTotal,
    limit,
    isGlobalLimit
  };
}
