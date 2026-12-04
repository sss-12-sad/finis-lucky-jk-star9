import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { LotteryBet } from '@/types/lottery';
import { AlertTriangle } from 'lucide-react';
import { checkBetLimit, generateTodCombinations, getBetNumberGroup, groupBetsByType, sortBetsByNumber } from '@/utils/lotteryUtils';

interface BetSummaryCompactProps {
  bets: LotteryBet[];
  limits: Record<string, number>;
  globalLimits: Record<string, number>;
}
const betTypes = [
  { key: '3ตัวเต็ง', label: '3ตัวตรง' },
  { key: '3ตัวโต๊ด', label: '3ตัวโต๊ด' },
  { key: '2ตัวบน', label: '2ตัวบน' },
  { key: '2ตัวล่าง', label: '2ตัวล่าง' }
];

const BetSummaryCompact = ({ bets, limits, globalLimits }: BetSummaryCompactProps) => {
  const [view, setView] = useState<'total' | 'details'>('total');
  const groupedBets = groupBetsByType(sortBetsByNumber([...bets]));
  const totalAllBets = bets.reduce((sum, bet) => sum + bet.amount, 0);
  const summarize = (typeBets: LotteryBet[]) => {
    const totals = new Map<string, number>();
    typeBets.forEach(bet => {
      const key = getBetNumberGroup(bet.betType, bet.numbers);
      totals.set(key, (totals.get(key) || 0) + bet.amount);
    });
    return Array.from(totals.entries()).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
  };

  return (
    <Card>
      <CardHeader className="space-y-3">
        <CardTitle className="text-center">สรุปเลขที่ซื้อ</CardTitle>
        <ToggleGroup type="single" value={view} onValueChange={value => value && setView(value as 'total' | 'details')} className="mx-auto grid w-full max-w-sm grid-cols-2 rounded-lg bg-muted p-1" aria-label="เลือกรูปแบบการแสดงยอด">
          <ToggleGroupItem value="total" className="data-[state=on]:bg-background data-[state=on]:shadow-sm">ยอดรวม</ToggleGroupItem>
          <ToggleGroupItem value="details" className="data-[state=on]:bg-background data-[state=on]:shadow-sm">รายละเอียดรายออเดอร์</ToggleGroupItem>
        </ToggleGroup>
        <p className="text-center text-lg font-semibold text-primary">ยอดรวมทั้งหมด: {totalAllBets.toLocaleString()} บาท</p>
      </CardHeader>
      <CardContent>
        {bets.length === 0 ? <p className="py-8 text-center text-muted-foreground">ยังไม่มีการแทง</p> : view === 'total' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {betTypes.map(type => {
              const rows = summarize(groupedBets[type.key] || []);
              const typeTotal = rows.reduce((sum, [, amount]) => sum + amount, 0);
              const typeLimit = globalLimits[type.key];
              const typeExceeded = typeLimit !== undefined && typeTotal > typeLimit;
              return <div key={type.key} className={`overflow-hidden rounded-lg border-2 ${typeExceeded ? 'border-red-500 bg-red-50' : 'border-border'}`}>
                <Table>
                  <TableHeader><TableRow><TableHead className="font-bold">{type.label}</TableHead><TableHead className={`text-right font-bold ${typeExceeded ? 'text-red-700' : ''}`}>{typeExceeded && <AlertTriangle className="mr-1 inline-block h-4 w-4" />}รวม {typeTotal.toLocaleString()}{typeLimit !== undefined && ` / ${typeLimit.toLocaleString()}`}</TableHead></TableRow></TableHeader>
                  <TableBody>{rows.length ? rows.map(([number, amount]) => <TableRow key={number}>
                    {(() => {
                      const status = checkBetLimit(bets, { numbers: number, betType: type.key, amount: 0 }, limits, globalLimits);
                      const exceeded = status.limit !== Infinity && status.currentTotal > status.limit;
                      const full = status.limit !== Infinity && status.currentTotal >= status.limit;
                      return <>
                        <TableCell className={`font-mono font-bold ${exceeded ? 'text-red-700' : ''}`}>{exceeded && <AlertTriangle className="mr-1 inline-block h-4 w-4" />}{number}{type.key === '3ตัวโต๊ด' && <div className="font-sans text-xs font-normal text-muted-foreground">โต๊ด: {generateTodCombinations(number).join(', ')}</div>}</TableCell>
                        <TableCell className={`text-right font-medium ${full ? 'bg-red-100 font-bold text-red-700' : ''}`}>{amount.toLocaleString()}{status.limit !== Infinity && <div className="text-xs">/ {status.limit.toLocaleString()}</div>}</TableCell>
                      </>;
                    })()}
                  </TableRow>) : <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground">ยังไม่มีการแทง</TableCell></TableRow>}</TableBody>
                </Table>
              </div>;
            })}
          </div>
        ) : <div className="overflow-hidden rounded-lg border">
          <Table><TableHeader><TableRow><TableHead>ผู้แทง</TableHead><TableHead>ประเภท</TableHead><TableHead>เลข</TableHead><TableHead className="text-right">ยอด / โควต้า</TableHead></TableRow></TableHeader>
            <TableBody>{[...bets].sort((a, b) => b.timestamp - a.timestamp).map(bet => {
              const status = checkBetLimit(bets, { numbers: bet.numbers, betType: bet.betType, amount: 0 }, limits, globalLimits);
              const exceeded = status.limit !== Infinity && status.currentTotal > status.limit;
              const full = status.limit !== Infinity && status.currentTotal >= status.limit;
              return <TableRow key={bet.id} className={exceeded ? 'bg-red-50' : ''}>
              <TableCell>{bet.customerName || 'ไม่ระบุชื่อ'}</TableCell><TableCell>{bet.betType}</TableCell>
              <TableCell className={`font-mono font-bold ${exceeded ? 'text-red-700' : ''}`}>{exceeded && <AlertTriangle className="mr-1 inline-block h-4 w-4" />}{bet.numbers}{bet.betType === '3ตัวโต๊ด' && <div className="font-sans text-xs font-normal text-muted-foreground">โต๊ด: {generateTodCombinations(bet.numbers).join(', ')}</div>}</TableCell>
              <TableCell className={`text-right font-medium ${full ? 'bg-red-100 font-bold text-red-700' : ''}`}>{bet.amount.toLocaleString()}{status.limit !== Infinity && <div className="text-xs">รวม {status.currentTotal.toLocaleString()} / {status.limit.toLocaleString()}{exceeded && ' ⚠️ เกินโควต้า'}</div>}</TableCell>
            </TableRow>;
            })}</TableBody>
          </Table>
        </div>}
      </CardContent>
    </Card>
  );
};

export default BetSummaryCompact;
