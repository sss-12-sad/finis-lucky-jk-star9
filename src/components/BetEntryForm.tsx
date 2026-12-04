import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { LotteryBet, ReservedNumbers } from '@/types/lottery';
import { checkBetLimit, getBetNumberGroup, isReservedNumber } from '@/utils/lotteryUtils';

interface BetEntryFormProps {
  customers: string[];
  rates: Record<string, number>;
  specialRates: Record<string, number>;
  limits: Record<string, number>;
  globalLimits: Record<string, number>;
  reservedNumbers: ReservedNumbers;
  reservedNumbersTimestamp: number;
  currentBets: LotteryBet[];
  onAddBet: (bet: Omit<LotteryBet, 'id' | 'timestamp'>) => void;
}

export default function BetEntryForm({
  customers,
  rates,
  specialRates,
  limits,
  globalLimits,
  reservedNumbers,
  reservedNumbersTimestamp,
  currentBets,
  onAddBet
}: BetEntryFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [betType, setBetType] = useState<string>('');
  const [betSubType, setBetSubType] = useState<string>(''); // เต็ง100% หรือ โต๊ด
  const [numbers, setNumbers] = useState('');
  const [amount, setAmount] = useState('');
  const [isSpecialRate, setIsSpecialRate] = useState(false); // อัตราพิเศษ
  const [isPreReservedNumber, setIsPreReservedNumber] = useState(false); // ก่อนออกเลขอั้น
  const [warning, setWarning] = useState<string | null>(null);
  const [reservedWarning, setReservedWarning] = useState<string | null>(null);
  const { toast } = useToast();

  const getEffectiveBetType = () => betType === '3ตัวเต็ง' && betSubType === 'โต๊ด'
    ? '3ตัวโต๊ด'
    : betType;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !betType || !numbers || !amount) {
      toast({
        title: "ข้อมูลไม่ครบถ้วน",
        description: "กรุณากรอกข้อมูลให้ครบทุกช่อง",
        variant: "destructive"
      });
      return;
    }

    // ตรวจสอบการเลือกประเภทย่อยสำหรับ 3ตัวเต็ง
    if (betType === '3ตัวเต็ง' && !betSubType) {
      toast({
        title: "กรุณาเลือกประเภท",
        description: "กรุณาเลือก เต็ง100% หรือ โต๊ด",
        variant: "destructive"
      });
      return;
    }

    // ตรวจสอบความถูกต้องของเลข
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
      return;
    }

    const betAmount = parseInt(amount);
    if (isNaN(betAmount) || betAmount <= 0) {
      toast({
        title: "จำนวนเงินไม่ถูกต้อง",
        description: "กรุณากรอกจำนวนเงินที่ถูกต้อง",
        variant: "destructive"
      });
      return;
    }

    // สร้างการแทงตามประเภทที่เลือก
    const finalBetType = getEffectiveBetType();
    
    const limitCheck = checkBetLimit(currentBets, {
      numbers: numericNumbers,
      betType: finalBetType,
      amount: betAmount
    }, limits, globalLimits);
    
    const newBet = {
      customerName,
      betType: finalBetType as LotteryBet['betType'],
      numbers: numericNumbers,
      amount: betAmount,
      isSpecialRate,
      isPreReservedNumber // เพิ่มฟิลด์ใหม่
    };
    
    onAddBet(newBet);

    // แสดงการเตือนถ้าเกินขีดจำกัด
    if (limitCheck.exceeded) {
      const limitType = limitCheck.isGlobalLimit ? "ขีดจำกัดทั่วไป" : "ขีดจำกัดเฉพาะเลข";
      setWarning(`เกิน${limitType}! ยอดปัจจุบัน: ${limitCheck.currentTotal.toLocaleString()} / ${limitCheck.limit.toLocaleString()} บาท`);
    } else {
      setWarning(null);
    }
    
    const preReservedText = isPreReservedNumber ? " (ก่อนออกเลขอั้น)" : "";
    toast({
      title: "บันทึกสำเร็จ",
      description: `บันทึกการแทง ${finalBetType} เลข ${numericNumbers} จำนวน ${betAmount} บาท${preReservedText}`
    });

    // เคลียร์ฟอร์ม (ยกเว้นชื่อลูกค้า)
    setBetType('');
    setBetSubType('');
    setNumbers('');
    setAmount('');
    setIsSpecialRate(false);
    setIsPreReservedNumber(false);
  };

  // ตรวจสอบขีดจำกัดแบบ real-time
  const checkCurrentLimit = () => {
    if (betType && numbers && amount) {
      const numericNumbers = numbers.replace(/\D/g, '');
      const betAmount = parseInt(amount);
      if (!isNaN(betAmount) && betAmount > 0) {
        const effectiveBetType = getEffectiveBetType();
        const limitCheck = checkBetLimit(currentBets, {
          numbers: numericNumbers,
          betType: effectiveBetType,
          amount: betAmount
        }, limits, globalLimits);
        if (limitCheck.exceeded) {
          const limitType = limitCheck.isGlobalLimit ? "ขีดจำกัดทั่วไป" : "ขีดจำกัดเฉพาะเลข";
          const numberGroup = getBetNumberGroup(effectiveBetType, numericNumbers);
          setWarning(`จะเกิน${limitType}! ${effectiveBetType} เลข ${numberGroup}: ${limitCheck.currentTotal.toLocaleString()} / ${limitCheck.limit.toLocaleString()} บาท`);
        } else {
          setWarning(null);
        }

        // ตรวจสอบเลขอั้น - แสดงคำเตือนสำหรับการแทงใหม่
        const reservedCheck = isReservedNumber(numericNumbers, effectiveBetType, reservedNumbers);
        if (reservedCheck.isReserved && !isPreReservedNumber) {
          setReservedWarning(`⚠️ เลขอั้น! จ่ายรางวัล ${reservedCheck.payoutRate}% สำหรับการแทงใหม่`);
        } else if (reservedCheck.isReserved && isPreReservedNumber) {
          setReservedWarning(`✅ เลขอั้น แต่ติ๊ก "ก่อนออกเลขอั้น" จ่ายรางวัลเต็ม 100%`);
        } else {
          setReservedWarning(null);
        }
      }
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="rounded-sm">
        <CardTitle className="text-base my-0 py-0 mx-0 px-[18px] font-bold text-red-600">ระบบคีย์ข้อมูล📲</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="customer">ชื่อลูกค้า</Label>
            <Input 
              id="customer" 
              value={customerName} 
              onChange={e => setCustomerName(e.target.value)} 
              placeholder="ชื่อลูกค้า" 
              list="customers" 
            />
            <datalist id="customers">
              {customers.map(name => <option key={name} value={name} />)}
            </datalist>
          </div>

          <div>
            <Label htmlFor="betType">ประเภทแทง</Label>
            <Select value={betType} onValueChange={value => {
              setBetType(value);
              setBetSubType(''); // รีเซ็ตตัวเลือกย่อย
              setTimeout(checkCurrentLimit, 100);
            }}>
              <SelectTrigger>
                <SelectValue placeholder="เลือกประเภท" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3ตัวเต็ง">3ตัวเต็ง (x{isSpecialRate ? specialRates['3ตัวเต็ง'] : rates['3ตัวเต็ง']})</SelectItem>
                <SelectItem value="3ตัวโต๊ด">3ตัวโต๊ด (x{isSpecialRate ? specialRates['3ตัวโต๊ด'] : rates['3ตัวโต๊ด']})</SelectItem>
                <SelectItem value="2ตัวบน">2ตัวบน (x{isSpecialRate ? specialRates['2ตัวบน'] : rates['2ตัวบน']})</SelectItem>
                <SelectItem value="2ตัวล่าง">2ตัวล่าง (x{isSpecialRate ? specialRates['2ตัวล่าง'] : rates['2ตัวล่าง']})</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {betType === '3ตัวเต็ง' && (
            <div>
              <Label htmlFor="betSubType">เลือกประเภท</Label>
              <Select value={betSubType} onValueChange={value => {
                setBetSubType(value);
                setTimeout(checkCurrentLimit, 100);
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="เลือกประเภท" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="เต็ง100%">เต็ง100% (เลขเต็งเท่านั้น)</SelectItem>
                  <SelectItem value="โต๊ด">โต๊ด (ชนะเมื่อเลขใดในโต๊ดตรงรางวัล)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label htmlFor="numbers">เลขที่แทง</Label>
            <Input 
              id="numbers" 
              value={numbers} 
              onChange={e => {
                setNumbers(e.target.value);
                setTimeout(checkCurrentLimit, 100);
              }} 
              placeholder={betType.includes('3ตัว') ? "เลข 3 หลัก" : "เลข 2 หลัก"} 
              maxLength={betType.includes('3ตัว') ? 3 : 2} 
            />
          </div>

          <div>
            <Label htmlFor="amount">จำนวนเงิน (บาท)</Label>
            <Input 
              id="amount" 
              type="number" 
              value={amount} 
              onChange={e => {
                setAmount(e.target.value);
                setTimeout(checkCurrentLimit, 100);
              }} 
              placeholder="จำnวนเงิน" 
              min="1" 
            />
          </div>

          {/* ระบบอัตราพิเศษ */}
          <div className="flex items-center space-x-2">
            <input 
              type="checkbox" 
              id="specialRate" 
              checked={isSpecialRate} 
              onChange={(e) => setIsSpecialRate(e.target.checked)}
              className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary focus:ring-2"
            />
            <Label htmlFor="specialRate" className="text-sm">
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
              id="preReservedNumber" 
              checked={isPreReservedNumber} 
              onChange={(e) => {
                setIsPreReservedNumber(e.target.checked);
                setTimeout(checkCurrentLimit, 100);
              }}
              className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary focus:ring-2"
            />
            <Label htmlFor="preReservedNumber" className="text-sm">
              <span className="text-green-600 font-medium">ก่อนออกเลขอั้น</span>
              <span className="text-xs text-muted-foreground block">
                (ไม่นับเป็นเลขอั้น รับรางวัลเต็ม)
              </span>
            </Label>
          </div>

          {warning && (
            <Alert variant="destructive">
              <AlertDescription>{warning}</AlertDescription>
            </Alert>
          )}

          {reservedWarning && (
            <Alert>
              <AlertDescription className={isPreReservedNumber ? "text-green-600" : "text-orange-600"}>
                {reservedWarning}
              </AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full">บันทึก</Button>
        </form>
      </CardContent>
    </Card>
  );
}
