import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/useDebounce';
import { LotteryBet, ReservedNumbers } from '@/types/lottery';
import { checkBetLimit, isReservedNumber, parseBetAmount, resolvePairedBetAmount } from '@/utils/lotteryUtils';

interface AdvancedBetEntryFormProps {
  customers: string[];
  rates: Record<string, number>;
  specialRates: Record<string, number>;
  limits: Record<string, number>;
  globalLimits: Record<string, number>;
  reservedNumbers: ReservedNumbers;
  reservedNumbersTimestamp: number;
  currentBets: LotteryBet[];
  onAddBet: (bet: Omit<LotteryBet, 'id' | 'timestamp'>) => void;
  onAddBets?: (bets: Omit<LotteryBet, 'id' | 'timestamp'>[]) => void;
}

// Local storage keys for remembering last entered data
const STORAGE_KEYS = {
  LAST_CUSTOMER: 'lottery_last_customer',
  LAST_BET_TYPE: 'lottery_last_bet_type',
  LAST_NUMBERS: 'lottery_last_numbers',
  LAST_AMOUNTS: 'lottery_last_amounts',
  LAST_OPTIONS: 'lottery_last_options'
};

const AdvancedBetEntryForm = React.memo(function AdvancedBetEntryForm({
  customers,
  rates,
  specialRates,
  limits,
  globalLimits,
  reservedNumbers,
  reservedNumbersTimestamp,
  currentBets,
  onAddBet,
  onAddBets
}: AdvancedBetEntryFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [betType, setBetType] = useState<string>('');
  const [numbers, setNumbers] = useState('');

  // สำหรับ 3ตัว (เต็ง/โต๊ด)
  const [includeThreeDigitTod, setIncludeThreeDigitTod] = useState(false);
  const [threeDigitTengAmount, setThreeDigitTengAmount] = useState('');
  const [threeDigitTodAmount, setThreeDigitTodAmount] = useState('');
  const [useSameAmountThreeDigit, setUseSameAmountThreeDigit] = useState(true);

  // สำหรับ 2ตัว (บน/ล่าง)
  const [includeTwoDigitDown, setIncludeTwoDigitDown] = useState(false);
  const [twoDigitUpAmount, setTwoDigitUpAmount] = useState('');
  const [twoDigitDownAmount, setTwoDigitDownAmount] = useState('');
  const [useSameAmountTwoDigit, setUseSameAmountTwoDigit] = useState(true);

  // สำหรับประเภทแทงเดี่ยว (3ตัวโต๊ด)
  const [singleAmount, setSingleAmount] = useState('');
  const [isSpecialRate, setIsSpecialRate] = useState(false);
  const [isPreReservedNumber, setIsPreReservedNumber] = useState(false);
  const isSubmittingRef = React.useRef(false);

  const { toast } = useToast();

  // Load last entered data on component mount
  useEffect(() => {
    try {
      const lastCustomer = localStorage.getItem(STORAGE_KEYS.LAST_CUSTOMER);
      const lastBetType = localStorage.getItem(STORAGE_KEYS.LAST_BET_TYPE);
      const lastNumbers = localStorage.getItem(STORAGE_KEYS.LAST_NUMBERS);
      const lastAmounts = localStorage.getItem(STORAGE_KEYS.LAST_AMOUNTS);
      const lastOptions = localStorage.getItem(STORAGE_KEYS.LAST_OPTIONS);

      if (lastCustomer) setCustomerName(lastCustomer);
      if (lastBetType) setBetType(lastBetType);
      if (lastNumbers) setNumbers(lastNumbers);
      
      if (lastAmounts) {
        const amounts = JSON.parse(lastAmounts);
        setThreeDigitTengAmount(amounts.threeDigitTengAmount || '');
        setThreeDigitTodAmount(amounts.threeDigitTodAmount || '');
        setTwoDigitUpAmount(amounts.twoDigitUpAmount || '');
        setTwoDigitDownAmount(amounts.twoDigitDownAmount || '');
        setSingleAmount(amounts.singleAmount || '');
      }

      if (lastOptions) {
        const options = JSON.parse(lastOptions);
        setIncludeThreeDigitTod(options.includeThreeDigitTod || false);
        setUseSameAmountThreeDigit(options.useSameAmountThreeDigit !== undefined ? options.useSameAmountThreeDigit : true);
        setIncludeTwoDigitDown(options.includeTwoDigitDown || false);
        setUseSameAmountTwoDigit(options.useSameAmountTwoDigit !== undefined ? options.useSameAmountTwoDigit : true);
        setIsSpecialRate(options.isSpecialRate || false);
        setIsPreReservedNumber(options.isPreReservedNumber || false);
      }
    } catch (error) {
      console.error('Error loading last entered data:', error);
    }
  }, []);

  // Save current data to localStorage (now includes numbers)
  const saveCurrentData = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LAST_CUSTOMER, customerName);
      localStorage.setItem(STORAGE_KEYS.LAST_BET_TYPE, betType);
      localStorage.setItem(STORAGE_KEYS.LAST_NUMBERS, numbers);
      localStorage.setItem(STORAGE_KEYS.LAST_AMOUNTS, JSON.stringify({
        threeDigitTengAmount,
        threeDigitTodAmount,
        twoDigitUpAmount,
        twoDigitDownAmount,
        singleAmount
      }));
      localStorage.setItem(STORAGE_KEYS.LAST_OPTIONS, JSON.stringify({
        includeThreeDigitTod,
        useSameAmountThreeDigit,
        includeTwoDigitDown,
        useSameAmountTwoDigit,
        isSpecialRate,
        isPreReservedNumber
      }));
    } catch (error) {
      console.error('Error saving current data:', error);
    }
  }, [customerName, betType, numbers, threeDigitTengAmount, threeDigitTodAmount, twoDigitUpAmount, twoDigitDownAmount, singleAmount, includeThreeDigitTod, useSameAmountThreeDigit, includeTwoDigitDown, useSameAmountTwoDigit, isSpecialRate, isPreReservedNumber]);

  // Debounce numbers input for validation
  const debouncedNumbers = useDebounce(numbers, 300);

  // Enhanced validation results with detailed limit checking
  const validationResults = useMemo(() => {
    if (!debouncedNumbers || !betType) {
      return { reservedWarning: null, limitWarnings: {} };
    }

    const numericNumbers = debouncedNumbers.replace(/\D/g, '');
    if (!numericNumbers) {
      return { reservedWarning: null, limitWarnings: {} };
    }

    const warnings: Record<string, string> = {};

    // ตรวจสอบเลขอั้น
    const reserved = isReservedNumber(numericNumbers, betType, reservedNumbers);
    let reservedWarning = null;
    
    if (reserved.isReserved) {
      if (isPreReservedNumber) {
        reservedWarning = `✅ เลขอั้น ${numericNumbers} (${betType}) แต่ติ๊ก "ก่อนออกเลขอั้น" จ่าย 100%`;
      } else {
        reservedWarning = `⚠️ เลขอั้น ${numericNumbers} (${betType}) จ่าย ${reserved.payoutRate}% สำหรับการแทงใหม่`;
      }
    }

    // ตรวจสอบขีดจำกัดสำหรับแต่ละประเภทการแทง
    const checkLimitForBet = (betTypeToCheck: string, amount: number) => {
      if (amount <= 0) return;
      
      const testBet = {
        numbers: numericNumbers,
        betType: betTypeToCheck,
        amount: amount
      };
      
      const limitCheck = checkBetLimit(currentBets, testBet, limits, globalLimits);
      const key = `${betTypeToCheck}-${numericNumbers}`;
      const newTotal = limitCheck.currentTotal;
      const currentTotal = newTotal - amount;
      const percentage = (newTotal / limitCheck.limit) * 100;
      
      console.log(`🔍 ตรวจสอบขีดจำกัด: ${betTypeToCheck} เลข ${numericNumbers}`);
      console.log(`📊 ยอดปัจจุบัน: ${currentTotal}, เพิ่ม: ${amount}, รวม: ${newTotal}`);
      console.log(`📏 ขีดจำกัด: ${limitCheck.limit}, เปอร์เซ็นต์: ${percentage.toFixed(1)}%`);
      
      if (limitCheck.exceeded) {
        const limitType = limitCheck.isGlobalLimit ? "ขีดจำกัดทั่วไป" : "ขีดจำกัดเฉพาะเลข";
        warnings[key] = `🚫 เกินขีดจำกัด! ${betTypeToCheck} เลข ${numericNumbers}: ${newTotal.toLocaleString()}/${limitCheck.limit.toLocaleString()} บาท (${limitType})`;
      } else if (percentage >= 80) {
        warnings[key] = `⚠️ ใกล้เต็ม: ${betTypeToCheck} เลข ${numericNumbers} = ${newTotal.toLocaleString()}/${limitCheck.limit.toLocaleString()} บาท (${percentage.toFixed(0)}%)`;
      } else if (percentage >= 50) {
        warnings[key] = `📊 ${betTypeToCheck} เลข ${numericNumbers}: ${newTotal.toLocaleString()}/${limitCheck.limit.toLocaleString()} บาท (${percentage.toFixed(0)}%)`;
      }
    };

    // ตรวจสอบตามประเภทการแทงที่เลือก
    if (betType === '3ตัวเต็ง') {
      const tengAmount = parseBetAmount(threeDigitTengAmount);
      if (tengAmount === null) return { reservedWarning: null, limitWarnings: {} };
      checkLimitForBet('3ตัวเต็ง', tengAmount);
      
      if (includeThreeDigitTod) {
        const todAmount = useSameAmountThreeDigit ? tengAmount : parseBetAmount(threeDigitTodAmount);
        if (todAmount === null) return { reservedWarning: null, limitWarnings: warnings };
        checkLimitForBet('3ตัวโต๊ด', todAmount);
      }
    } else if (betType === '2ตัวบน') {
      const upAmount = parseBetAmount(twoDigitUpAmount);
      if (upAmount === null) return { reservedWarning: null, limitWarnings: warnings };
      checkLimitForBet('2ตัวบน', upAmount);
      
      if (includeTwoDigitDown) {
        const downAmount = resolvePairedBetAmount(upAmount, parseBetAmount(twoDigitDownAmount) || 0, useSameAmountTwoDigit);
        if (downAmount <= 0) return { reservedWarning: null, limitWarnings: warnings };
        checkLimitForBet('2ตัวล่าง', downAmount);
      }
    } else if (betType) {
      const amount = parseBetAmount(singleAmount);
      if (amount === null) return { reservedWarning: null, limitWarnings: warnings };
      checkLimitForBet(betType, amount);
    }

    return { reservedWarning, limitWarnings: warnings };
  }, [
    debouncedNumbers, 
    betType, 
    reservedNumbers, 
    isPreReservedNumber, 
    currentBets, 
    limits, 
    globalLimits,
    threeDigitTengAmount,
    threeDigitTodAmount,
    includeThreeDigitTod,
    useSameAmountThreeDigit,
    twoDigitUpAmount,
    twoDigitDownAmount,
    includeTwoDigitDown,
    useSameAmountTwoDigit,
    singleAmount
  ]);

  // Reset form function (only clear numbers and amounts, keep other settings)
  const resetForm = useCallback(() => {
    setNumbers('');
    setThreeDigitTengAmount('');
    setThreeDigitTodAmount('');
    setTwoDigitUpAmount('');
    setTwoDigitDownAmount('');
    setSingleAmount('');
  }, []);

  // Handle bet type change
  const handleBetTypeChange = useCallback((value: string) => {
    setBetType(value);
    // Don't reset form when changing bet type, keep the data
  }, []);

  // Validation function
  const validateInputs = useCallback(() => {
    if (!customerName || !betType || !numbers) {
      toast({
        title: "ข้อมูลไม่ครบถ้วน",
        description: "กรุณากรอกข้อมูลให้ครบทุกช่อง",
        variant: "destructive"
      });
      return false;
    }

    const numericNumbers = numbers.replace(/\D/g, '');
    let isValidNumbers = false;
    if (betType.includes('3ตัว') && numericNumbers.length === 3) {
      isValidNumbers = true;
    } else if (betType.includes('2ตัว') && numericNumbers.length === 2) {
      isValidNumbers = true;
    }
    if (!isValidNumbers) {
      toast({
        title: "เลขไม่ถูกต้อง",
        description: betType.includes('3ตัว') ? "กรุณากรอกเลข 3 หลัก" : "กรุณากรอกเลข 2 หลัก",
        variant: "destructive"
      });
      return false;
    }

    if (betType === '3ตัวเต็ง') {
      if (parseBetAmount(threeDigitTengAmount) === null || (includeThreeDigitTod && !useSameAmountThreeDigit && parseBetAmount(threeDigitTodAmount) === null)) {
        toast({
          title: "กรุณากรอกจำนวนเงิน",
          description: "กรุณากรอกจำนวนเงินให้ครบถ้วน",
          variant: "destructive"
        });
        return false;
      }
    } else if (betType === '2ตัวบน') {
      if (parseBetAmount(twoDigitUpAmount) === null || (includeTwoDigitDown && !useSameAmountTwoDigit && parseBetAmount(twoDigitDownAmount) === null)) {
        toast({
          title: "กรุณากรอกจำนวนเงิน",
          description: "กรุณากรอกจำนวนเงินให้ครบถ้วน",
          variant: "destructive"
        });
        return false;
      }
    } else {
      if (parseBetAmount(singleAmount) === null) {
        toast({
          title: "กรุณากรอกจำนวนเงิน",
          description: "กรุณากรอกจำนวนเงิน",
          variant: "destructive"
        });
        return false;
      }
    }
    return true;
  }, [customerName, betType, numbers, threeDigitTengAmount, includeThreeDigitTod, useSameAmountThreeDigit, threeDigitTodAmount, twoDigitUpAmount, includeTwoDigitDown, useSameAmountTwoDigit, twoDigitDownAmount, singleAmount, toast]);

  // Add bet with limit information (always allows saving)
  const addBetWithCheck = useCallback((betType: LotteryBet['betType'], numbers: string, amount: number, entryGroupId?: string) => {
    console.log(`🎯 เตรียมเพิ่มการแทง: ${betType} เลข ${numbers} จำนวน ${amount} บาท`);
    
    const limitCheck = checkBetLimit(currentBets, {
      numbers,
      betType,
      amount
    }, limits, globalLimits);

    console.log(`📊 ผลการตรวจสอบขีดจำกัด:`, limitCheck);

    const newBet = {
      customerName,
      betType,
      numbers,
      amount,
      entryGroupId,
      isSpecialRate,
      isPreReservedNumber
    };

    console.log('✅ เตรียมเพิ่มการแทง:', newBet);
    
    // ระบุสถานะการเกินขีดจำกัด
    if (limitCheck.exceeded) {
      const limitType = limitCheck.isGlobalLimit ? "ขีดจำกัดทั่วไป" : "ขีดจำกัดเฉพาะเลข";
      return {
        success: true,
        bet: newBet,
        exceeded: true,
        info: `${betType} เลข ${numbers} เกิน${limitType} (${limitCheck.currentTotal.toLocaleString()}/${limitCheck.limit.toLocaleString()} บาท)`
      };
    } else {
      const percentage = (limitCheck.currentTotal / limitCheck.limit) * 100;
      if (percentage >= 80) {
        return {
          success: true,
          bet: newBet,
          exceeded: false,
          info: `${betType} เลข ${numbers}: ${limitCheck.currentTotal.toLocaleString()}/${limitCheck.limit.toLocaleString()} บาท (${percentage.toFixed(0)}%)`
        };
      }
      return { success: true, exceeded: false, info: null, bet: newBet };
    }
  }, [currentBets, limits, globalLimits, customerName, isSpecialRate, isPreReservedNumber]);

  // Handle form submission
  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    if (!validateInputs()) {
      isSubmittingRef.current = false;
      return;
    }

    const numericNumbers = numbers.replace(/\D/g, '');
    const savedBets: string[] = [];
    const exceededBets: string[] = [];
    const infoBets: string[] = [];
    const pendingBets: Omit<LotteryBet, 'id' | 'timestamp'>[] = [];

    try {
      const entryGroupId = Date.now().toString() + Math.random().toString(36).slice(2, 10);
      const preReservedText = isPreReservedNumber ? " (ก่อนออกเลขอั้น)" : "";

      if (betType === '3ตัวเต็ง') {
        const tengAmount = parseBetAmount(threeDigitTengAmount);
        if (tengAmount === null) return;
        const result1 = addBetWithCheck('3ตัวเต็ง', numericNumbers, tengAmount, entryGroupId);
        pendingBets.push(result1.bet);
        if (result1.success) {
          savedBets.push(`3ตัวเต็ง เลข ${numericNumbers} จำนวน ${tengAmount} บาท${preReservedText}`);
          if (result1.exceeded) {
            exceededBets.push(result1.info!);
          } else if (result1.info) {
            infoBets.push(result1.info);
          }
        }

        if (includeThreeDigitTod) {
          const todAmount = useSameAmountThreeDigit ? tengAmount : parseBetAmount(threeDigitTodAmount);
          if (todAmount === null) return;
          const result2 = addBetWithCheck('3ตัวโต๊ด', numericNumbers, todAmount, entryGroupId);
          pendingBets.push(result2.bet);
          if (result2.success) {
            savedBets.push(`3ตัวโต๊ด เลข ${numericNumbers} จำนวน ${todAmount} บาท${preReservedText}`);
            if (result2.exceeded) {
              exceededBets.push(result2.info!);
            } else if (result2.info) {
              infoBets.push(result2.info);
            }
          }
        }
      } else if (betType === '2ตัวบน') {
        const upAmount = parseBetAmount(twoDigitUpAmount);
        if (upAmount === null) return;
        const result1 = addBetWithCheck('2ตัวบน', numericNumbers, upAmount, entryGroupId);
        pendingBets.push(result1.bet);
        if (result1.success) {
          savedBets.push(`2ตัวบน เลข ${numericNumbers} จำนวน ${upAmount} บาท${preReservedText}`);
          if (result1.exceeded) {
            exceededBets.push(result1.info!);
          } else if (result1.info) {
            infoBets.push(result1.info);
          }
        }

        if (includeTwoDigitDown) {
          const downAmount = resolvePairedBetAmount(upAmount, parseBetAmount(twoDigitDownAmount) || 0, useSameAmountTwoDigit);
          if (downAmount <= 0) return;
          const result2 = addBetWithCheck('2ตัวล่าง', numericNumbers, downAmount, entryGroupId);
          pendingBets.push(result2.bet);
          if (result2.success) {
            savedBets.push(`2ตัวล่าง เลข ${numericNumbers} จำนวน ${downAmount} บาท${preReservedText}`);
            if (result2.exceeded) {
              exceededBets.push(result2.info!);
            } else if (result2.info) {
              infoBets.push(result2.info);
            }
          }
        }
      } else {
        const amount = parseBetAmount(singleAmount);
        if (amount === null) return;
        const result = addBetWithCheck(betType as LotteryBet['betType'], numericNumbers, amount, entryGroupId);
        pendingBets.push(result.bet);
        if (result.success) {
          savedBets.push(`${betType} เลข ${numericNumbers} จำนวน ${amount} บาท${preReservedText}`);
          if (result.exceeded) {
            exceededBets.push(result.info!);
          } else if (result.info) {
            infoBets.push(result.info);
          }
        }
      }

      console.log('📋 ผลการบันทึก:', { savedBets, exceededBets, infoBets });
      
      if (savedBets.length > 0) {
        if (onAddBets) onAddBets(pendingBets);
        else pendingBets.forEach(onAddBet);
        // Save current data for next time
        saveCurrentData();
        
        let toastMessage = `บันทึกสำเร็จ: ${savedBets.join(', ')}`;
        
        if (exceededBets.length > 0) {
          toastMessage += `\n\n⚠️ เกินขีดจำกัด:\n${exceededBets.join('\n')}`;
        }
        
        if (infoBets.length > 0) {
          toastMessage += `\n\n📊 สถานะ:\n${infoBets.join('\n')}`;
        }

        toast({
          title: exceededBets.length > 0 ? "⚠️ บันทึกสำเร็จ (มีรายการเกิน)" : "✅ บันทึกสำเร็จ",
          description: toastMessage,
          variant: exceededBets.length > 0 ? "destructive" : "default"
        });
        
        // Only reset numbers and amounts, keep other settings
        resetForm();
      }
    } catch (error) {
      console.error('💥 เกิดข้อผิดพลาดในการบันทึก:', error);
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถบันทึกการแทงได้",
        variant: "destructive"
      });
    } finally {
      isSubmittingRef.current = false;
    }
  }, [validateInputs, numbers, isPreReservedNumber, betType, threeDigitTengAmount, includeThreeDigitTod, useSameAmountThreeDigit, threeDigitTodAmount, twoDigitUpAmount, includeTwoDigitDown, useSameAmountTwoDigit, twoDigitDownAmount, singleAmount, addBetWithCheck, toast, resetForm, saveCurrentData, onAddBets, onAddBet]);

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="rounded-sm">
        <CardTitle className="text-base my-0 py-0 mx-0 px-[18px] font-bold text-red-600">
          ระบบคีย์ข้อมูลขั้นสูง📲
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <Label htmlFor="customer">ชื่อลูกค้า</Label>
            <Input 
              id="customer" 
              value={customerName} 
              onChange={(e) => setCustomerName(e.target.value)} 
              placeholder="ชื่อลูกค้า" 
              list="customers" 
            />
            <datalist id="customers">
              {customers.map(name => <option key={name} value={name} />)}
            </datalist>
          </div>

          
          <div>
            <Label htmlFor="betType">ประเภทแทง</Label>
            <Select value={betType} onValueChange={handleBetTypeChange}>
              <SelectTrigger>
                <SelectValue placeholder="เลือกประเภท" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3ตัวเต็ง">3ตัว (เต็ง/โต๊ด)</SelectItem>
                <SelectItem value="3ตัวโต๊ด">3ตัวโต๊ด</SelectItem>
                <SelectItem value="2ตัวบน">2ตัว (บน/ล่าง)</SelectItem>
                <SelectItem value="2ตัวล่าง">2ตัวล่าง</SelectItem>
              </SelectContent>
            </Select>
          </div>

          
          <div>
            <Label htmlFor="numbers">เลขที่แทง</Label>
            <Input 
              id="numbers" 
              value={numbers} 
              onChange={(e) => setNumbers(e.target.value)}
              placeholder={betType.includes('3ตัว') ? "เลข 3 หลัก" : "เลข 2 หลัก"} 
              maxLength={betType.includes('3ตัว') ? 3 : 2} 
            />
          </div>

          {/* แสดงคำเตือนขีดจำกัดทันทีหลังกรอกเลข */}
          {Object.keys(validationResults.limitWarnings).length > 0 && (
            <div className="space-y-2">
              {Object.values(validationResults.limitWarnings).map((warning, index) => (
                <Alert key={index} className={`py-2 ${warning.includes('เกินขีดจำกัด') ? 'border-red-500 bg-red-50' : warning.includes('ใกล้เต็ม') ? 'border-orange-500 bg-orange-50' : 'border-blue-500 bg-blue-50'}`}>
                  <AlertDescription className={`text-xs font-medium ${warning.includes('เกินขีดจำกัด') ? 'text-red-700' : warning.includes('ใกล้เต็ม') ? 'text-orange-700' : 'text-blue-700'}`}>
                    {warning}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          )}

          {/* สำหรับ 3ตัว (เต็ง/โต๊ด) */}
          {betType === '3ตัวเต็ง' && (
            <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
              <div>
                <Label htmlFor="threeDigitTengAmount">จำนวนเงิน 3ตัวเต็ง (บาท)</Label>
                <Input 
                  id="threeDigitTengAmount" 
                  type="number" 
                  value={threeDigitTengAmount} 
                  onChange={e => setThreeDigitTengAmount(e.target.value)} 
                  placeholder="จำนวนเงิน 3ตัวเต็ง" 
                  min="1" 
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="includeThreeDigitTod" 
                  checked={includeThreeDigitTod} 
                  onCheckedChange={checked => setIncludeThreeDigitTod(checked as boolean)} 
                />
                <Label htmlFor="includeThreeDigitTod" className="text-sm">
                  แทง 3ตัวโต๊ด ด้วย
                </Label>
              </div>

              {includeThreeDigitTod && (
                <>
                  <div>
                    <Label htmlFor="threeDigitTodAmount">จำนวนเงิน 3ตัวโต๊ด (บาท)</Label>
                    <Input 
                      id="threeDigitTodAmount" 
                      type="number" 
                      value={threeDigitTodAmount} 
                      onChange={e => {
                        setThreeDigitTodAmount(e.target.value);
                        // หากมีการกรอกราคาโต๊ด ให้ไม่ใช้ราคาเดียวกัน
                        if (e.target.value && e.target.value.trim() !== '') {
                          setUseSameAmountThreeDigit(false);
                        }
                      }} 
                      placeholder="ราคาโต๊ด (ว่างเปล่า = ราคาเดียวกันกับเต็ง)" 
                      min="1" 
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="useSameAmountThreeDigit" 
                      checked={useSameAmountThreeDigit} 
                      onCheckedChange={checked => {
                        setUseSameAmountThreeDigit(checked as boolean);
                        // หากติ๊กใช้ราคาเดียวกัน ให้ล้างราคาโต๊ด
                        if (checked) {
                          setThreeDigitTodAmount('');
                        }
                      }} 
                    />
                    <Label htmlFor="useSameAmountThreeDigit" className="text-sm">
                      ใช้จำนวนเงินเดียวกัน
                    </Label>
                  </div>
                </>
              )}
            </div>
          )}

          {/* สำหรับ 2ตัว (บน/ล่าง) */}
          {betType === '2ตัวบน' && (
            <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
              <div>
                <Label htmlFor="twoDigitUpAmount">จำนวนเงิน 2ตัวบน (บาท)</Label>
                <Input 
                  id="twoDigitUpAmount" 
                  type="number" 
                  value={twoDigitUpAmount} 
                  onChange={e => setTwoDigitUpAmount(e.target.value)} 
                  placeholder="จำนวนเงิน 2ตัวบน" 
                  min="1" 
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="includeTwoDigitDown" 
                  checked={includeTwoDigitDown} 
                  onCheckedChange={checked => {
                    const included = checked as boolean;
                    setIncludeTwoDigitDown(included);
                    if (included) {
                      setUseSameAmountTwoDigit(true);
                      setTwoDigitDownAmount('');
                    }
                  }} 
                />
                <Label htmlFor="includeTwoDigitDown" className="text-sm">
                  แทง 2ตัวล่าง ด้วย
                </Label>
              </div>

              {includeTwoDigitDown && (
                <>
                  <div>
                    <Label htmlFor="twoDigitDownAmount">จำนวนเงิน 2ตัวล่าง (บาท)</Label>
                    <Input
                      id="twoDigitDownAmount"
                      type="number"
                      value={twoDigitDownAmount}
                      onChange={e => {
                        setTwoDigitDownAmount(e.target.value);
                        if (e.target.value.trim() !== '') setUseSameAmountTwoDigit(false);
                      }}
                      placeholder="จำนวนเงิน 2ตัวล่าง (เว้นว่าง = ใช้ราคาเดียวกับ 2ตัวบน)"
                      min="1"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="useSameAmountTwoDigit"
                      checked={useSameAmountTwoDigit}
                      onCheckedChange={checked => {
                        setUseSameAmountTwoDigit(checked === true);
                        if (checked === true) setTwoDigitDownAmount('');
                      }}
                    />
                    <Label htmlFor="useSameAmountTwoDigit" className="text-sm">
                      ใช้จำนวนเงินเดียวกันกับ 2ตัวบน
                    </Label>
                  </div>
                </>
              )}
            </div>
          )}

          {/* สำหรับประเภทแทงเดี่ยว */}
          {betType && betType !== '3ตัวเต็ง' && betType !== '2ตัวบน' && (
            <div>
              <Label htmlFor="singleAmount">จำนวนเงิน (บาท)</Label>
              <Input 
                id="singleAmount" 
                type="number" 
                value={singleAmount} 
                onChange={(e) => setSingleAmount(e.target.value)} 
                placeholder="จำนวนเงิน" 
                min="1" 
              />
            </div>
          )}

          {/* ระบบอัตราพิเศษ */}
          <div className="flex items-center space-x-2">
            <input 
              type="checkbox" 
              id="specialRateAdvanced" 
              checked={isSpecialRate} 
              onChange={(e) => setIsSpecialRate(e.target.checked)} 
              className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary focus:ring-2" 
            />
            <Label htmlFor="specialRateAdvanced" className="text-sm">
              ใช้อัตราจ่ายพิเศษ {isSpecialRate && betType && (
                <span className="text-primary font-medium">
                  (x{specialRates[betType as keyof typeof specialRates]})
                </span>
              )}
            </Label>
          </div>

          {/* เพิ่มช็อคบ็อกส์ก่อนออกเลขอั้น */}
          <div className="flex items-center space-x-2">
            <input 
              type="checkbox" 
              id="preReservedNumberAdvanced" 
              checked={isPreReservedNumber} 
              onChange={(e) => setIsPreReservedNumber(e.target.checked)}
              className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary focus:ring-2" 
            />
            <Label htmlFor="preReservedNumberAdvanced" className="text-sm">
              <span className="text-green-600 font-medium">ก่อนออกเลขอั้น</span>
              <span className="text-xs text-muted-foreground block">
                (ไม่นับเป็นเลขอั้น รับรางวัลเต็ม)
              </span>
            </Label>
          </div>

          {validationResults.reservedWarning && (
            <Alert>
              <AlertDescription className={isPreReservedNumber ? "text-green-600" : "text-orange-600"}>
                {validationResults.reservedWarning}
              </AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full">
            บันทึก
          </Button>
        </form>
      </CardContent>
    </Card>
  );
});

export default AdvancedBetEntryForm;
