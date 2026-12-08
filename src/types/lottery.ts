export interface LotteryBet {
  id: string;
  customerName: string;
  customerPhone?: string;
  betType: '3ตัวเต็ง' | '3ตัวโต๊ด' | '2ตัวบน' | '2ตัวล่าง';
  numbers: string;
  amount: number;
  timestamp: number;
  /** Links bets created together in one form submission, such as straight + tod. */
  entryGroupId?: string;
  isSpecialRate?: boolean; // สำหรับอัตราพิเศษ
  isPreReservedNumber?: boolean; // แทงก่อนออกเลขอั้น รับอัตราเต็ม
  reservedNumbersTimestamp?: number; // สำหรับระบบเลขอั้นแบ่งรอบ
}

export interface LotteryResult {
  firstPrize: string; // 6 หลัก
  lastTwoDigits: string; // 2 หลัก (ไม่ใช่รางวัลที่1)
}

export interface BetRate {
  '3ตัวเต็ง': number;
  '3ตัวโต๊ด': number;
  '2ตัวบน': number;
  '2ตัวล่าง': number;
}

export interface SpecialBetRate {
  '3ตัวเต็ง': number;
  '3ตัวโต๊ด': number;
  '2ตัวบน': number;
  '2ตัวล่าง': number;
}

export interface Customer {
  name: string;
  phone: string;
  details?: string;
}

export interface BetLimit {
  '3ตัวเต็ง': { [key: string]: number };
  '3ตัวโต๊ด': { [key: string]: number };
  '2ตัวบน': { [key: string]: number };
  '2ตัวล่าง': { [key: string]: number };
}

export interface GlobalLimit {
  '3ตัวเต็ง': number;
  '3ตัวโต๊ด': number;
  '2ตัวบน': number;
  '2ตัวล่าง': number;
}

export interface ReservedNumber {
  numbers: string;
  betType: '3ตัวเต็ง' | '3ตัวโต๊ด' | '2ตัวบน' | '2ตัวล่าง';
  payoutRate: number; // เปอร์เซ็นต์ที่จ่าย (0-100)
}

export interface ReservedNumbers {
  '3ตัวเต็ง': { [key: string]: number };
  '3ตัวโต๊ด': { [key: string]: number };
  '2ตัวบน': { [key: string]: number };
  '2ตัวล่าง': { [key: string]: number };
}

export interface WinningBet extends LotteryBet {
  winAmount: number;
  actualNumbers: string[]; // สำหรับ 3ตัวโต๊ด
}

export interface CustomerSummary {
  customerName: string;
  bets: LotteryBet[];
  winnings: WinningBet[];
  totalBet: number;
  totalWin: number;
  netResult: number; // ลบ = ลูกค้าได้ เพิ่ม = เจ้ามือได้
}
