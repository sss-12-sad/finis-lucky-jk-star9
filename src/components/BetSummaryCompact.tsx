import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LotteryBet } from '@/types/lottery';
import { AlertTriangle } from 'lucide-react';
import { checkBetLimit, generateTodCombinations, getBetNumberGroup, groupBetsByType, sortBetsByNumber } from '@/utils/lotteryUtils';
import EditBetDialog from './EditBetDialog';
import DeleteBetDialog from './DeleteBetDialog';

interface BetSummaryCompactProps {
  bets: LotteryBet[];
  limits: Record<string, number>;
  globalLimits: Record<string, number>;
  initialView?: 'total' | 'details';
  showToggle?: boolean;
  onUpdateBet?: (betId: string, updatedBet: Partial<LotteryBet>) => void;
  onDeleteBet?: (betId: string) => void;
  onNavigate?: (target: { view: 'total' | 'details'; betId?: string; betType?: LotteryBet['betType']; numbers?: string }) => void;
  focusTarget?: { view: 'total' | 'details'; betType?: LotteryBet['betType']; numbers?: string };
}
const betTypes = [
  { key: '3ตัวเต็ง', label: '3ตัวตรง' },
  { key: '3ตัวโต๊ด', label: '3ตัวโต๊ด' },
  { key: '2ตัวบน', label: '2ตัวบน' },
  { key: '2ตัวล่าง', label: '2ตัวล่าง' }
];

const BetSummaryCompact = ({ bets, limits, globalLimits, initialView = 'total', showToggle = true, onUpdateBet, onDeleteBet, onNavigate, focusTarget }: BetSummaryCompactProps) => {
  const [view, setView] = useState<'total' | 'details'>(initialView);
  const [selectedGroup, setSelectedGroup] = useState<Pick<LotteryBet, 'betType' | 'numbers'> | null>(focusTarget?.numbers && focusTarget.betType ? { betType: focusTarget.betType, numbers: focusTarget.numbers } : null);
  const groupedBets = groupBetsByType(sortBetsByNumber([...bets]));
  const totalAllBets = bets.reduce((sum, bet) => sum + bet.amount, 0);
  const selectedBets = selectedGroup
    ? bets
        .filter(bet => bet.betType === selectedGroup.betType && getBetNumberGroup(bet.betType, bet.numbers) === getBetNumberGroup(selectedGroup.betType, selectedGroup.numbers))
        .sort((a, b) => b.timestamp - a.timestamp)
    : [];
  const selectedTotal = selectedBets.reduce((sum, bet) => sum + bet.amount, 0);
  useEffect(() => {
    if (focusTarget?.view === 'total' && focusTarget.betType && focusTarget.numbers) {
      setSelectedGroup({ betType: focusTarget.betType, numbers: focusTarget.numbers });
    }
  }, [focusTarget]);
  const openGroup = (betType: LotteryBet['betType'], numbers: string) => {
    setSelectedGroup({ betType, numbers });
    onNavigate?.({ view: 'total', betType, numbers });
  };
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
        {showToggle && <ToggleGroup type="single" value={view} onValueChange={value => value && setView(value as 'total' | 'details')} className="mx-auto grid w-full max-w-sm grid-cols-2 rounded-lg bg-muted p-1" aria-label="เลือกรูปแบบการแสดงยอด">
          <ToggleGroupItem value="total" className="data-[state=on]:bg-background data-[state=on]:shadow-sm">ยอดรวม</ToggleGroupItem>
          <ToggleGroupItem value="details" className="data-[state=on]:bg-background data-[state=on]:shadow-sm">รายละเอียดรายออเดอร์</ToggleGroupItem>
        </ToggleGroup>}
        <p className="text-center text-lg font-semibold text-primary">ยอดรวมทั้งหมด: {totalAllBets.toLocaleString()} บาท</p>
      </CardHeader>
      <CardContent>
        {bets.length === 0 ? <p className="py-8 text-center text-muted-foreground">ยังไม่มีการแทง</p> : view === 'total' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {betTypes.map(type => {
              const rows = summarize(groupedBets[type.key] || []);
              const typeTotal = rows.reduce((sum, [, amount]) => sum + amount, 0);
              const typeLimit = globalLimits[type.key];
              return <div key={type.key} className="overflow-hidden rounded-lg border-2 border-border">
                <Table>
                  <TableHeader><TableRow><TableHead className="whitespace-nowrap font-bold">{type.label}</TableHead><TableHead className="whitespace-nowrap text-right font-bold">รวม {typeTotal.toLocaleString()}{typeLimit !== undefined && ` / ${typeLimit.toLocaleString()}`}</TableHead></TableRow></TableHeader>
                  <TableBody>{rows.length ? rows.map(([number, amount]) => {
                      const status = checkBetLimit(bets, { numbers: number, betType: type.key, amount: 0 }, limits, globalLimits);
                      const exceeded = status.limit !== Infinity && status.currentTotal > status.limit;
                      const full = status.limit !== Infinity && status.currentTotal >= status.limit;
                      const numberContent = <>{exceeded && <AlertTriangle className="mr-1 inline-block h-4 w-4" />}{number}{type.key === '3ตัวโต๊ด' && <div className="font-sans text-xs font-normal text-muted-foreground">โต๊ด: {generateTodCombinations(number).join(', ')}</div>}</>;
                              const canOpenGroup = Boolean(onUpdateBet && onDeleteBet);
                              return <TableRow
                                className={canOpenGroup ? 'cursor-pointer hover:bg-muted/50' : undefined}
                                onClick={canOpenGroup || onNavigate ? () => openGroup(type.key as LotteryBet['betType'], number) : undefined}
                                onKeyDown={canOpenGroup || onNavigate ? event => {
                                  if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    openGroup(type.key as LotteryBet['betType'], number);
                                  }
                                } : undefined}
                                role={canOpenGroup ? 'button' : undefined}
                                tabIndex={canOpenGroup ? 0 : undefined}
                                aria-label={canOpenGroup ? `ดูรายการเลข ${number}` : undefined}
                              >
                        <TableCell
                          className={`font-mono font-bold ${exceeded ? 'text-red-700' : ''}`}
                          onClick={canOpenGroup || onNavigate ? () => openGroup(type.key as LotteryBet['betType'], number) : undefined}
                        >
                          {numberContent}
                        </TableCell>
                        <TableCell
                          className={`whitespace-nowrap text-right font-medium ${full ? 'bg-red-100 font-bold text-red-700' : ''}`}
                          onClick={canOpenGroup || onNavigate ? () => openGroup(type.key as LotteryBet['betType'], number) : undefined}
                        ><span>{amount.toLocaleString()}</span>{status.limit !== Infinity && <span className="ml-1 text-xs">/ {status.limit.toLocaleString()}</span>}{exceeded && <AlertTriangle className="ml-1 inline-block h-4 w-4" />}</TableCell>
                              </TableRow>;
                  }) : <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground">ยังไม่มีการแทง</TableCell></TableRow>}</TableBody>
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
              return <TableRow key={bet.id} className={`cursor-pointer ${exceeded ? 'bg-red-50' : ''}`} onClick={() => onNavigate?.({ view: 'details', betId: bet.id })}>
              <TableCell>{bet.customerName || 'ไม่ระบุชื่อ'}</TableCell><TableCell>{bet.betType}</TableCell>
              <TableCell className={`font-mono font-bold ${exceeded ? 'text-red-700' : ''}`}>{exceeded && <AlertTriangle className="mr-1 inline-block h-4 w-4" />}{bet.numbers}{bet.betType === '3ตัวโต๊ด' && <div className="font-sans text-xs font-normal text-muted-foreground">โต๊ด: {generateTodCombinations(bet.numbers).join(', ')}</div>}</TableCell>
              <TableCell className={`whitespace-nowrap text-right font-medium ${full ? 'bg-red-100 font-bold text-red-700' : ''}`}><span>{bet.amount.toLocaleString()}</span>{status.limit !== Infinity && <span className="ml-1 text-xs">(รวม {status.currentTotal.toLocaleString()} / {status.limit.toLocaleString()})</span>}{exceeded && <AlertTriangle className="ml-1 inline-block h-4 w-4" />}</TableCell>
            </TableRow>;
            })}</TableBody>
          </Table>
        </div>}
      </CardContent>
      {onUpdateBet && onDeleteBet && (
        <Dialog open={selectedGroup !== null} onOpenChange={open => !open && setSelectedGroup(null)}>
          <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>รายการที่รวมเป็น {selectedGroup?.numbers}</DialogTitle>
              <DialogDescription>
                {selectedGroup?.betType} · รวม {selectedTotal.toLocaleString()} · {selectedBets.length} รายการ
              </DialogDescription>
            </DialogHeader>
            <div className="divide-y">
              {selectedBets.map(bet => (
                <div key={bet.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{bet.customerName || 'ไม่ระบุชื่อ'}</p>
                    <p className="text-sm text-muted-foreground">{bet.betType} · {bet.numbers}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-medium">{bet.amount.toLocaleString()}</span>
                    <EditBetDialog bet={bet} onUpdateBet={onUpdateBet} linkedBets={bets} />
                    <DeleteBetDialog betId={bet.id} onDeleteBet={onDeleteBet} />
                  </div>
                </div>
              ))}
              {selectedBets.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">ไม่มีรายการเหลือในกลุ่มนี้</p>}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};

export default BetSummaryCompact;
