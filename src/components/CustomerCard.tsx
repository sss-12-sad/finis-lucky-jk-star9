import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CustomerSummary, ReservedNumbers, LotteryBet } from '@/types/lottery';
import { sortBetsByNumber, groupBetsByType } from '@/utils/lotteryUtils';
import BetItem from './BetItem';

interface CustomerCardProps {
  summary: CustomerSummary;
  reservedNumbers: ReservedNumbers;
  onUpdateBet: (betId: string, updatedBet: Partial<LotteryBet>) => void;
  onDeleteBet: (betId: string) => void;
  highlightBetId?: string;
}

export default function CustomerCard({ summary, reservedNumbers, onUpdateBet, onDeleteBet, highlightBetId }: CustomerCardProps) {
  const getBetTypeColor = (betType: string) => {
    switch (betType) {
      case '3ตัวเต็ง': return 'bg-red-100 text-red-800';
      case '3ตัวโต๊ด': return 'bg-blue-100 text-blue-800';
      case '2ตัวบน': return 'bg-green-100 text-green-800';
      case '2ตัวล่าง': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const groupedBets = groupBetsByType(summary.bets);
  const betTypes = ['3ตัวเต็ง', '3ตัวโต๊ด', '2ตัวบน', '2ตัวล่าง'];
  
  return (
    <Card key={summary.customerName} className="w-full">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg">{summary.customerName}</CardTitle>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">ผลสุทธิ</div>
            <div className={`text-lg font-bold ${
              summary.netResult > 0 ? 'text-green-600' : 
              summary.netResult < 0 ? 'text-red-600' : 'text-gray-600'
            }`}>
              {summary.netResult > 0 ? '+' : ''}{summary.netResult.toLocaleString()} บาท
            </div>
            <div className="text-xs text-muted-foreground">
              แทง: {summary.totalBet.toLocaleString()} | ชนะ: {summary.totalWin.toLocaleString()}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {betTypes.map(betType => {
          const betsOfType = groupedBets[betType];
          if (!betsOfType || betsOfType.length === 0) return null;
          
          const sortedBets = sortBetsByNumber(betsOfType);
          
          return (
            <div key={betType} className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={getBetTypeColor(betType)}>
                  {betType}
                </Badge>
                <div className="text-sm text-muted-foreground">
                  ({sortedBets.length} รายการ | {sortedBets.reduce((sum, bet) => sum + bet.amount, 0).toLocaleString()} บาท)
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-2">
                {sortedBets.map((bet) => {
                  const winning = summary.winnings.find(w => w.id === bet.id);
                  
                  return (
                    <BetItem
                      key={bet.id}
                      bet={bet}
                      winning={winning}
                      reservedNumbers={reservedNumbers}
                      onUpdateBet={onUpdateBet}
                      onDeleteBet={onDeleteBet}
                      highlighted={highlightBetId === bet.id}
                      linkedBets={summary.bets}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
