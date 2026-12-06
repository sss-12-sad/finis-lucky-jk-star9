import { useEffect, useMemo, useState } from 'react';
import { CustomerSummary as CustomerSummaryType, LotteryBet, ReservedNumbers } from '@/types/lottery';
import CustomerCard from './CustomerCard';
import OverallSummary from './OverallSummary';
import BetSummaryCompact from './BetSummaryCompact';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Download } from 'lucide-react';
import { downloadTextSummary } from '@/utils/summaryDownload';
interface CustomerSummaryProps {
  summaries: CustomerSummaryType[];
  reservedNumbers: ReservedNumbers;
  limits: Record<string, number>;
  globalLimits: Record<string, number>;
  onUpdateBet: (betId: string, updatedBet: Partial<LotteryBet>) => void;
  onDeleteBet: (betId: string) => void;
  focusTarget?: { view: 'total' | 'details'; betId?: string; betType?: LotteryBet['betType']; numbers?: string } | null;
}
export default function CustomerSummary({
  summaries,
  reservedNumbers,
  limits,
  globalLimits,
  onUpdateBet,
  onDeleteBet,
  focusTarget
}: CustomerSummaryProps) {
  const [view, setView] = useState<'total' | 'details'>('total');
  useEffect(() => {
    if (!focusTarget) return;
    setView(focusTarget.view);
    if (focusTarget.view === 'details' && focusTarget.betId) {
      requestAnimationFrame(() => document.getElementById(`bet-detail-${focusTarget.betId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    }
  }, [focusTarget]);
  const bets = useMemo(() => summaries.flatMap(summary => summary.bets), [summaries]);
  const sortedSummaries = useMemo(() => [...summaries].sort((a, b) => b.netResult - a.netResult), [summaries]);
  return <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-bold py-0 text-xs">สรุปยอด</h2>
        <Button
          onClick={() => downloadTextSummary(summaries)}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Download size={16} />
          ดาวน์โหลดสรุป
        </Button>
      </div>

      <ToggleGroup type="single" value={view} onValueChange={value => value && setView(value as 'total' | 'details')} className="mx-auto grid w-full max-w-lg grid-cols-2 rounded-lg bg-muted p-1" aria-label="เลือกรูปแบบสรุป">
        <ToggleGroupItem value="total" className="data-[state=on]:bg-background data-[state=on]:shadow-sm">ยอดรวมตามเลข</ToggleGroupItem>
        <ToggleGroupItem value="details" className="data-[state=on]:bg-background data-[state=on]:shadow-sm">รายละเอียดรายคน</ToggleGroupItem>
      </ToggleGroup>

      {view === 'total' ? <BetSummaryCompact bets={bets} limits={limits} globalLimits={globalLimits} showToggle={false} focusTarget={focusTarget || undefined} onUpdateBet={onUpdateBet} onDeleteBet={onDeleteBet} /> : <>
      {summaries.length === 0 ? <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            ยังไม่มีข้อมูลการแทง
          </CardContent>
        </Card> : sortedSummaries.map(summary => <CustomerCard key={summary.customerName} summary={summary} reservedNumbers={reservedNumbers} onUpdateBet={onUpdateBet} onDeleteBet={onDeleteBet} highlightBetId={focusTarget?.betId} />)}
      
      <OverallSummary summaries={summaries} />
      </>}
    </div>;
}
