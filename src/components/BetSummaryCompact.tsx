import { LotteryBet } from '@/types/lottery';
import { sortBetsByNumber, groupBetsByType, generateTodCombinations } from '@/utils/lotteryUtils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface BetSummaryCompactProps {
  bets: LotteryBet[];
}

const BetSummaryCompact = ({ bets }: BetSummaryCompactProps) => {
  const sortedBets = sortBetsByNumber(bets);
  const groupedBets = groupBetsByType(sortedBets);
  
  const summarizeByNumber = (bets: LotteryBet[]) => {
    const summary = new Map<string, number>();
    bets.forEach(bet => {
      const current = summary.get(bet.numbers) || 0;
      summary.set(bet.numbers, current + bet.amount);
    });
    return Array.from(summary.entries())
      .map(([number, amount]) => ({ number, amount }))
      .sort((a, b) => parseInt(a.number) - parseInt(b.number));
  };
  
  const betTypes = [
    { key: '3ตัวเต็ง', label: '3ตัวตรง', color: 'text-blue-600' },
    { key: '3ตัวโต๊ด', label: '3ตัวโต๊ด', color: 'text-purple-600' },
    { key: '2ตัวบน', label: '2ตัวบน', color: 'text-green-600' },
    { key: '2ตัวล่าง', label: '2ตัวล่าง', color: 'text-orange-600' }
  ];
  
  const totalAllBets = bets.reduce((sum, bet) => sum + bet.amount, 0);

  const getBgColor = (key: string) => {
    switch (key) {
      case '3ตัวเต็ง':
        return 'bg-blue-50 dark:bg-blue-950/30';
      case '3ตัวโต๊ด':
        return 'bg-purple-50 dark:bg-purple-950/30';
      case '2ตัวบน':
        return 'bg-green-50 dark:bg-green-950/30';
      case '2ตัวล่าง':
        return 'bg-orange-50 dark:bg-orange-950/30';
      default:
        return 'bg-muted';
    }
  };

  const getHeaderBgColor = (key: string) => {
    switch (key) {
      case '3ตัวเต็ง':
        return 'bg-blue-100 dark:bg-blue-900/50';
      case '3ตัวโต๊ด':
        return 'bg-purple-100 dark:bg-purple-900/50';
      case '2ตัวบน':
        return 'bg-green-100 dark:bg-green-900/50';
      case '2ตัวล่าง':
        return 'bg-orange-100 dark:bg-orange-900/50';
      default:
        return 'bg-muted';
    }
  };

  const renderBetTypeTable = (key: string, label: string, color: string) => {
    const betsForType = groupedBets[key] || [];
    const summary = summarizeByNumber(betsForType);
    const typeTotal = summary.reduce((sum, item) => sum + item.amount, 0);
    
    return (
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className={`${getHeaderBgColor(key)} hover:${getHeaderBgColor(key)}`}>
              <TableHead className="font-bold text-foreground border-r border-border py-1 px-2">{label}</TableHead>
              <TableHead className="text-right font-bold text-foreground py-1 px-2">
                รวม {typeTotal.toLocaleString()}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {summary.length > 0 ? (
              summary.map(({ number, amount }) => (
                <TableRow key={number} className={getBgColor(key)}>
                  <TableCell className={`font-mono font-bold ${color} border-r border-border py-1 px-2`}>
                    <div>{number}</div>
                    {key === '3ตัวโต๊ด' && (
                      <div className="font-sans text-xs font-normal text-muted-foreground whitespace-normal">
                        โต๊ด: {generateTodCombinations(number).join(', ')}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium py-1 px-2">
                    {amount.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow className={getBgColor(key)}>
                <TableCell colSpan={2} className="text-center text-muted-foreground py-1 px-2">
                  ยังไม่มีการแทง
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center">สรุปเลขที่ซื้อ</CardTitle>
        <p className="text-center text-lg font-semibold text-primary">
          ยอดรวม: {totalAllBets.toLocaleString()}
        </p>
      </CardHeader>
      <CardContent>
        {bets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* คอลัมน์ซ้าย */}
            <div className="space-y-4">
              {renderBetTypeTable('3ตัวเต็ง', '3ตัวตรง', 'text-blue-600 dark:text-blue-400')}
              {renderBetTypeTable('2ตัวบน', '2ตัวบน', 'text-green-600 dark:text-green-400')}
            </div>
            
            {/* คอลัมน์ขวา */}
            <div className="space-y-4">
              {renderBetTypeTable('3ตัวโต๊ด', '3ตัวโต๊ด', 'text-purple-600 dark:text-purple-400')}
              {renderBetTypeTable('2ตัวล่าง', '2ตัวล่าง', 'text-orange-600 dark:text-orange-400')}
            </div>
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">ยังไม่มีการแทง</p>
        )}
      </CardContent>
    </Card>
  );
};

export default BetSummaryCompact;