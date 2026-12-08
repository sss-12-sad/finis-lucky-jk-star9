
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { LotteryBet, LotteryResult, BetRate, SpecialBetRate, Customer, BetLimit, GlobalLimit, ReservedNumbers } from '@/types/lottery';

const STORAGE_KEYS = {
  BETS: 'lottery_bets',
  RESULT: 'lottery_result', 
  RATES: 'lottery_rates',
  SPECIAL_RATES: 'lottery_special_rates',
  CUSTOMERS: 'lottery_customers',
  LIMITS: 'lottery_limits',
  GLOBAL_LIMITS: 'lottery_global_limits',
  RESERVED_NUMBERS: 'lottery_reserved_numbers',
  RESERVED_NUMBERS_TIMESTAMP: 'lottery_reserved_numbers_timestamp',
  THEME: 'lottery_theme'
};

const DEFAULT_RATES: BetRate = {
  '3ตัวเต็ง': 400,
  '3ตัวโต๊ด': 100,
  '2ตัวบน': 70,
  '2ตัวล่าง': 70
};

const DEFAULT_SPECIAL_RATES: SpecialBetRate = {
  '3ตัวเต็ง': 400,
  '3ตัวโต๊ด': 90,
  '2ตัวบน': 70,
  '2ตัวล่าง': 70
};

const DEFAULT_GLOBAL_LIMITS: GlobalLimit = {
  '3ตัวเต็ง': 100,
  '3ตัวโต๊ด': 100,
  '2ตัวบน': 100,
  '2ตัวล่าง': 100
};

const DEFAULT_RESERVED_NUMBERS: ReservedNumbers = {
  '3ตัวเต็ง': {},
  '3ตัวโต๊ด': {},
  '2ตัวบน': {},
  '2ตัวล่าง': {}
};

export function useLotteryStorage() {
  const [bets, setBets] = useState<LotteryBet[]>([]);
  const [result, setResult] = useState<LotteryResult | null>(null);
  const [rates, setRates] = useState<BetRate>(DEFAULT_RATES);
  const [specialRates, setSpecialRates] = useState<SpecialBetRate>(DEFAULT_SPECIAL_RATES);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [limits, setLimits] = useState<BetLimit>({
    '3ตัวเต็ง': {},
    '3ตัวโต๊ด': {},
    '2ตัวบน': {},
    '2ตัวล่าง': {}
  });
  const [globalLimits, setGlobalLimits] = useState<GlobalLimit>(DEFAULT_GLOBAL_LIMITS);
  const [reservedNumbers, setReservedNumbers] = useState<ReservedNumbers>(DEFAULT_RESERVED_NUMBERS);
  const [reservedNumbersTimestamp, setReservedNumbersTimestamp] = useState<number>(Date.now());
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Use ref to prevent unnecessary re-renders during localStorage operations
  const isInitialLoadRef = useRef(true);
  const saveTimeoutsRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Debounced localStorage save function
  const debouncedSave = useCallback((key: string, data: unknown) => {
    const existingTimeout = saveTimeoutsRef.current[key];
    if (existingTimeout) clearTimeout(existingTimeout);
    
    saveTimeoutsRef.current[key] = setTimeout(() => {
      try {
        if (data === null || data === undefined) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, JSON.stringify(data));
        }
      } catch (error) {
        console.error('Failed to save to localStorage:', error);
      } finally {
        delete saveTimeoutsRef.current[key];
      }
    }, 100);
  }, []);

  const saveImmediately = useCallback((key: string, data: unknown) => {
    const existingTimeout = saveTimeoutsRef.current[key];
    if (existingTimeout) {
      clearTimeout(existingTimeout);
      delete saveTimeoutsRef.current[key];
    }
    try {
      if (data === null || data === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }, []);

  // โหลดข้อมูลจาก localStorage
  useEffect(() => {
    if (!isInitialLoadRef.current) return;
    
    const readJson = <T,>(key: string): T | undefined => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) as T : undefined;
      } catch (error) {
        console.error(`Failed to load ${key} from localStorage:`, error);
        return undefined;
      }
    };

    const savedBets = readJson<LotteryBet[]>(STORAGE_KEYS.BETS);
    if (Array.isArray(savedBets)) setBets(savedBets);
    const savedResult = readJson<LotteryResult>(STORAGE_KEYS.RESULT);
    if (savedResult) setResult(savedResult);
    const savedRates = readJson<BetRate>(STORAGE_KEYS.RATES);
    if (savedRates) setRates(savedRates);
    const savedSpecialRates = readJson<SpecialBetRate>(STORAGE_KEYS.SPECIAL_RATES);
    if (savedSpecialRates) setSpecialRates(savedSpecialRates);
    const savedCustomers = readJson<Customer[]>(STORAGE_KEYS.CUSTOMERS);
    if (Array.isArray(savedCustomers)) setCustomers(savedCustomers);
    const savedLimits = readJson<BetLimit>(STORAGE_KEYS.LIMITS);
    if (savedLimits) setLimits(savedLimits);
    const savedGlobalLimits = readJson<GlobalLimit>(STORAGE_KEYS.GLOBAL_LIMITS);
    if (savedGlobalLimits) setGlobalLimits(savedGlobalLimits);
    const savedReservedNumbers = readJson<ReservedNumbers>(STORAGE_KEYS.RESERVED_NUMBERS);
    if (savedReservedNumbers) setReservedNumbers(savedReservedNumbers);
    try {
      const timestamp = localStorage.getItem(STORAGE_KEYS.RESERVED_NUMBERS_TIMESTAMP);
      if (timestamp) {
        const parsedTimestamp = Number.parseInt(timestamp, 10);
        if (Number.isFinite(parsedTimestamp)) setReservedNumbersTimestamp(parsedTimestamp);
      }
    } catch (error) {
      console.error(`Failed to load ${STORAGE_KEYS.RESERVED_NUMBERS_TIMESTAMP}:`, error);
    }
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
        document.documentElement.classList.toggle('dark', savedTheme === 'dark');
      }
    } catch (error) {
      console.error(`Failed to load ${STORAGE_KEYS.THEME}:`, error);
    }
    isInitialLoadRef.current = false;
  }, []);

  // Optimized save functions with useCallback
  const saveBets = useCallback((newBets: LotteryBet[]) => {
    setBets(newBets);
    saveImmediately(STORAGE_KEYS.BETS, newBets);
  }, [saveImmediately]);

  const saveResult = useCallback((newResult: LotteryResult | null) => {
    setResult(newResult);
    debouncedSave(STORAGE_KEYS.RESULT, newResult);
  }, [debouncedSave]);

  const saveRates = useCallback((newRates: BetRate) => {
    setRates(newRates);
    debouncedSave(STORAGE_KEYS.RATES, newRates);
  }, [debouncedSave]);

  const saveSpecialRates = useCallback((newSpecialRates: SpecialBetRate) => {
    setSpecialRates(newSpecialRates);
    debouncedSave(STORAGE_KEYS.SPECIAL_RATES, newSpecialRates);
  }, [debouncedSave]);

  const saveTheme = useCallback((newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
    debouncedSave(STORAGE_KEYS.THEME, newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  }, [debouncedSave]);

  const saveCustomers = useCallback((newCustomers: Customer[]) => {
    setCustomers(newCustomers);
    debouncedSave(STORAGE_KEYS.CUSTOMERS, newCustomers);
  }, [debouncedSave]);

  const saveLimits = useCallback((newLimits: BetLimit) => {
    setLimits(newLimits);
    debouncedSave(STORAGE_KEYS.LIMITS, newLimits);
  }, [debouncedSave]);

  const saveGlobalLimits = useCallback((newGlobalLimits: GlobalLimit) => {
    setGlobalLimits(newGlobalLimits);
    debouncedSave(STORAGE_KEYS.GLOBAL_LIMITS, newGlobalLimits);
  }, [debouncedSave]);

  const saveReservedNumbers = useCallback((newReservedNumbers: ReservedNumbers) => {
    setReservedNumbers(newReservedNumbers);
    debouncedSave(STORAGE_KEYS.RESERVED_NUMBERS, newReservedNumbers);
  }, [debouncedSave]);

  // เพิ่มการแทงใหม่ - Optimized version
  const addBet = useCallback((bet: Omit<LotteryBet, 'id' | 'timestamp'>) => {
    const newBet: LotteryBet = {
      ...bet,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      reservedNumbersTimestamp: reservedNumbersTimestamp
    };
    
    console.log('💾 เพิ่มการแทงใน useLotteryStorage:', newBet);
    
    setBets(prevBets => {
      const updatedBets = [...prevBets, newBet];
      saveImmediately(STORAGE_KEYS.BETS, updatedBets);
      console.log('💾 ข้อมูลการแทงหลังอัปเดต:', updatedBets.length, 'รายการ');
      return updatedBets;
    });
    
    return newBet;
  }, [reservedNumbersTimestamp, saveImmediately]);

  const addBets = useCallback((betsToAdd: Omit<LotteryBet, 'id' | 'timestamp'>[]) => {
    const timestamp = Date.now();
    const newBets: LotteryBet[] = betsToAdd.map((bet, index) => ({
      ...bet,
      id: `${timestamp + index}-${Math.random().toString(36).slice(2, 11)}`,
      timestamp: timestamp + index,
      reservedNumbersTimestamp
    }));
    setBets(prevBets => {
      const updatedBets = [...prevBets, ...newBets];
      saveImmediately(STORAGE_KEYS.BETS, updatedBets);
      return updatedBets;
    });
    return newBets;
  }, [reservedNumbersTimestamp, saveImmediately]);

  // เพิ่มลูกค้าใหม่
  const addCustomer = useCallback((customer: Customer) => {
    setCustomers(prevCustomers => {
      const existing = prevCustomers.find(c => c.name === customer.name);
      let updatedCustomers;
      
      if (existing) {
        updatedCustomers = prevCustomers.map(c => 
          c.name === customer.name ? customer : c
        );
      } else {
        updatedCustomers = [...prevCustomers, customer];
      }
      
      debouncedSave(STORAGE_KEYS.CUSTOMERS, updatedCustomers);
      return updatedCustomers;
    });
  }, [debouncedSave]);

  // แก้ไขบิล
  const updateBet = useCallback((betId: string, updatedBet: Partial<LotteryBet>) => {
    setBets(prevBets => {
      const newBets = prevBets.map(bet => 
        bet.id === betId ? { ...bet, ...updatedBet } : bet
      );
      saveImmediately(STORAGE_KEYS.BETS, newBets);
      return newBets;
    });
  }, [saveImmediately]);

  // ลบบิล
  const deleteBet = useCallback((betId: string) => {
    setBets(prevBets => {
      const newBets = prevBets.filter(bet => bet.id !== betId);
      saveImmediately(STORAGE_KEYS.BETS, newBets);
      return newBets;
    });
  }, [saveImmediately]);

  // ลบขีดจำกัดเฉพาะเลข
  const deleteSpecificLimit = useCallback((betType: keyof BetLimit, numbers: string) => {
    setLimits(prevLimits => {
      const newLimits = { ...prevLimits };
      delete newLimits[betType][numbers];
      debouncedSave(STORAGE_KEYS.LIMITS, newLimits);
      return newLimits;
    });
  }, [debouncedSave]);

  // แก้ไขขีดจำกัดเฉพาะเลข
  const updateSpecificLimit = useCallback((betType: keyof BetLimit, numbers: string, newAmount: number) => {
    setLimits(prevLimits => {
      const newLimits = {
        ...prevLimits,
        [betType]: {
          ...prevLimits[betType],
          [numbers]: newAmount
        }
      };
      debouncedSave(STORAGE_KEYS.LIMITS, newLimits);
      return newLimits;
    });
  }, [debouncedSave]);

  // ลบลูกค้า
  const deleteCustomer = useCallback((customerName: string) => {
    setCustomers(prevCustomers => {
      const newCustomers = prevCustomers.filter(c => c.name !== customerName);
      debouncedSave(STORAGE_KEYS.CUSTOMERS, newCustomers);
      return newCustomers;
    });
  }, [debouncedSave]);

  // เพิ่มเลขอั้น
  const addReservedNumber = useCallback((betType: keyof ReservedNumbers, numbers: string, payoutRate: number = 50) => {
    const newTimestamp = Date.now();
    setReservedNumbersTimestamp(newTimestamp);
    localStorage.setItem(STORAGE_KEYS.RESERVED_NUMBERS_TIMESTAMP, newTimestamp.toString());

    setReservedNumbers(prevReserved => {
      const newReservedNumbers = {
        ...prevReserved,
        [betType]: {
          ...prevReserved[betType],
          [numbers]: payoutRate
        }
      };
      debouncedSave(STORAGE_KEYS.RESERVED_NUMBERS, newReservedNumbers);
      return newReservedNumbers;
    });
  }, [debouncedSave]);

  // ลบเลขอั้น
  const deleteReservedNumber = useCallback((betType: keyof ReservedNumbers, numbers: string) => {
    setReservedNumbers(prevReserved => {
      const newReservedNumbers = { ...prevReserved };
      delete newReservedNumbers[betType][numbers];
      debouncedSave(STORAGE_KEYS.RESERVED_NUMBERS, newReservedNumbers);
      return newReservedNumbers;
    });
  }, [debouncedSave]);

  // แก้ไขเลขอั้น
  const updateReservedNumber = useCallback((betType: keyof ReservedNumbers, numbers: string, payoutRate: number) => {
    setReservedNumbers(prevReserved => {
      const newReservedNumbers = {
        ...prevReserved,
        [betType]: {
          ...prevReserved[betType],
          [numbers]: payoutRate
        }
      };
      debouncedSave(STORAGE_KEYS.RESERVED_NUMBERS, newReservedNumbers);
      return newReservedNumbers;
    });
  }, [debouncedSave]);

  // เคลียร์งวดล่าสุด
  const clearCurrentRound = useCallback(() => {
    setBets([]);
    setResult(null);
    setRates(DEFAULT_RATES);
    setSpecialRates(DEFAULT_SPECIAL_RATES);
    
    // Clear localStorage immediately for this action
    try {
      localStorage.removeItem(STORAGE_KEYS.BETS);
      localStorage.removeItem(STORAGE_KEYS.RESULT);
      localStorage.setItem(STORAGE_KEYS.RATES, JSON.stringify(DEFAULT_RATES));
      localStorage.setItem(STORAGE_KEYS.SPECIAL_RATES, JSON.stringify(DEFAULT_SPECIAL_RATES));
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
    }
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      Object.values(saveTimeoutsRef.current).forEach(clearTimeout);
      saveTimeoutsRef.current = {};
    };
  }, []);

  return {
    bets,
    result,
    rates,
    specialRates,
    customers,
    limits,
    globalLimits,
    reservedNumbers,
    reservedNumbersTimestamp,
    theme,
    addBet,
    addBets,
    addCustomer,
    updateBet,
    deleteBet,
    deleteCustomer,
    deleteSpecificLimit,
    updateSpecificLimit,
    addReservedNumber,
    deleteReservedNumber,
    updateReservedNumber,
    saveResult,
    saveRates,
    saveSpecialRates,
    saveTheme,
    saveLimits,
    saveGlobalLimits,
    saveReservedNumbers,
    clearCurrentRound
  };
}
