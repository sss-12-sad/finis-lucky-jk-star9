
import { LotteryBet, WinningBet, ReservedNumbers } from '@/types/lottery';
import { generateTodCombinations, isReservedNumber } from '@/utils/lotteryUtils';
import EditBetDialog from './EditBetDialog';
import DeleteBetDialog from './DeleteBetDialog';
import PreReservedIndicator from './PreReservedIndicator';

interface BetItemProps {
  bet: LotteryBet;
  winning?: WinningBet;
  reservedNumbers: ReservedNumbers;
  onUpdateBet: (betId: string, updatedBet: Partial<LotteryBet>) => void;
  onDeleteBet: (betId: string) => void;
  highlighted?: boolean;
  linkedBets?: LotteryBet[];
}

export default function BetItem({ bet, winning, reservedNumbers, onUpdateBet, onDeleteBet, highlighted = false, linkedBets = [] }: BetItemProps) {
  const renderBetNumbers = (bet: LotteryBet) => {
    if (bet.betType === '3ตัวโต๊ด') {
      const combinations = generateTodCombinations(bet.numbers);
      return (
        <div className="text-xs">
          <div className="font-bold">{bet.numbers}</div>
          <div className="text-muted-foreground">
            ({combinations.join(', ')})
          </div>
        </div>
      );
    }
    return <span className="font-mono font-bold">{bet.numbers}</span>;
  };

  const isPreReservedBet = (bet as any).isPreReservedNumber;
  const reservedInfo = isReservedNumber(bet.numbers, bet.betType, reservedNumbers);

  return (
    <div id={`bet-detail-${bet.id}`} key={bet.id} className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
      highlighted ? 'bg-yellow-100 border-yellow-400 ring-2 ring-yellow-300' :
      winning ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
    }`}>
      <div className="flex items-center gap-3">
        <div>
          {renderBetNumbers(bet)}
          {/* แสดงหมายเหตุเลขอั้นและก่อนออกเลขอั้น */}
          <div className="flex flex-col gap-1 mt-1">
            {reservedInfo.isReserved && !isPreReservedBet && (
              <div className="text-xs text-orange-600 font-medium">
                ⚠️ เลขอั้น ({reservedInfo.payoutRate}%)
              </div>
            )}
            {isPreReservedBet && (
              <PreReservedIndicator 
                isPreReservedNumber={true}
                isWinning={!!winning}
              />
            )}
          </div>
        </div>
        <div className="text-sm">
          <div className="font-medium">{bet.amount.toLocaleString()} บาท</div>
          <div className="text-muted-foreground">
            {winning ? (
              <span className="text-green-600 font-bold">
                ชนะ: {winning.winAmount.toLocaleString()} บาท
                {isPreReservedBet && reservedInfo.isReserved && (
                  <div className="text-xs text-green-700">
                    (รางวัลเต็ม 100%)
                  </div>
                )}
              </span>
            ) : (
              <span className="text-red-600">แพ้</span>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex gap-2">
        <EditBetDialog bet={bet} onUpdateBet={onUpdateBet} linkedBets={linkedBets} />
        <DeleteBetDialog betId={bet.id} onDeleteBet={onDeleteBet} />
      </div>
    </div>
  );
}
