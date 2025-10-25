import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { LotteryResult } from '@/types/lottery';

interface ResultEntryFormProps {
  currentResult: LotteryResult | null;
  onSaveResult: (result: LotteryResult) => void;
}

export default function ResultEntryForm({ currentResult, onSaveResult }: ResultEntryFormProps) {
  const [firstPrize, setFirstPrize] = useState(currentResult?.firstPrize || '');
  const [lastTwoDigits, setLastTwoDigits] = useState(currentResult?.lastTwoDigits || '');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // ตรวจสอบรางวัลที่ 1 (6 หลัก)
    const cleanFirstPrize = firstPrize.replace(/\D/g, '');
    if (cleanFirstPrize.length !== 6) {
      toast({
        title: "รางวัลที่ 1 ไม่ถูกต้อง",
        description: "กรุณากรอกเลข 6 หลัก",
        variant: "destructive"
      });
      return;
    }

    // ตรวจสอบเลขท้าย 2 ตัว
    const cleanLastTwo = lastTwoDigits.replace(/\D/g, '');
    if (cleanLastTwo.length !== 2) {
      toast({
        title: "เลขท้าย 2 ตัวไม่ถูกต้อง",
        description: "กรุณากรอกเลข 2 หลัก",
        variant: "destructive"
      });
      return;
    }

    const result: LotteryResult = {
      firstPrize: cleanFirstPrize,
      lastTwoDigits: cleanLastTwo
    };

    onSaveResult(result);
    
    toast({
      title: "บันทึกผลรางวัลสำเร็จ",
      description: `รางวัลที่ 1: ${cleanFirstPrize}, เลขท้าย 2 ตัว: ${cleanLastTwo}`,
    });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>กรอกผลรางวัล</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="firstPrize">รางวัลที่ 1 (6 หลัก)</Label>
            <Input
              id="firstPrize"
              value={firstPrize}
              onChange={(e) => setFirstPrize(e.target.value)}
              placeholder="123456"
              maxLength={6}
            />
          </div>

          <div>
            <Label htmlFor="lastTwoDigits">เลขท้าย 2 ตัว (ไม่ใช่รางวัลที่ 1)</Label>
            <Input
              id="lastTwoDigits"
              value={lastTwoDigits}
              onChange={(e) => setLastTwoDigits(e.target.value)}
              placeholder="12"
              maxLength={2}
            />
          </div>

          <Button type="submit" className="w-full">
            บันทึกผลรางวัล
          </Button>
        </form>

        {currentResult && (
          <div className="mt-4 p-3 bg-muted rounded-lg">
            <h4 className="font-medium mb-2">ผลรางวัลปัจจุบัน:</h4>
            <p>รางวัลที่ 1: <span className="font-mono font-bold">{currentResult.firstPrize}</span></p>
            <p>เลขท้าย 2 ตัว: <span className="font-mono font-bold">{currentResult.lastTwoDigits}</span></p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}