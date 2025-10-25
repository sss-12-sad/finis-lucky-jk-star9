import { CustomerSummary as CustomerSummaryType, LotteryBet, ReservedNumbers } from '@/types/lottery';
import NumberSummaryTable from './NumberSummaryTable';
import CustomerCard from './CustomerCard';
import OverallSummary from './OverallSummary';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { downloadTextSummary } from '@/utils/summaryDownload';
interface CustomerSummaryProps {
  summaries: CustomerSummaryType[];
  reservedNumbers: ReservedNumbers;
  onUpdateBet: (betId: string, updatedBet: Partial<LotteryBet>) => void;
  onDeleteBet: (betId: string) => void;
}
export default function CustomerSummary({
  summaries,
  reservedNumbers,
  onUpdateBet,
  onDeleteBet
}: CustomerSummaryProps) {
  // Debug: ตรวจสอบข้อมูลที่ได้รับ
  console.log('📊 ข้อมูลสรุปลูกค้า:', summaries);
  console.log('📊 จำนวนการแทงทั้งหมด:', summaries.reduce((total, s) => total + s.bets.length, 0));
  
  // เรียงลูกค้าตามผลสุทธิ (เจ้ามือได้มากสุดก่อน)
  const sortedSummaries = summaries.sort((a, b) => b.netResult - a.netResult);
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
      
      <NumberSummaryTable summaries={summaries} />
      
      {summaries.length === 0 ? <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            ยังไม่มีข้อมูลการแทง
          </CardContent>
        </Card> : sortedSummaries.map(summary => <CustomerCard key={summary.customerName} summary={summary} reservedNumbers={reservedNumbers} onUpdateBet={onUpdateBet} onDeleteBet={onDeleteBet} />)}
      
      <OverallSummary summaries={summaries} />
    </div>;
}