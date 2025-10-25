import { LotteryBet } from '@/types/lottery';
import { sortBetsByNumber, groupBetsByType, generateTodCombinations } from '@/utils/lotteryUtils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface BetSummaryTableProps {
  bets: LotteryBet[];
}

const BetSummaryTable = ({ bets }: BetSummaryTableProps) => {
  // เรียงลำดับตามที่ต้องการ
  const sortedBets = sortBetsByNumber(bets);
  
  // จัดกลุ่มตามประเภท
  const groupedBets = groupBetsByType(sortedBets);
  
  // สรุปยอดแทงสำหรับแต่ละเลข
  const summarizeByNumber = (bets: LotteryBet[]) => {
    const summary = new Map<string, { amount: number; combinations?: string[] }>();
    
    bets.forEach(bet => {
      const current = summary.get(bet.numbers) || { amount: 0 };
      const newAmount = current.amount + bet.amount;
      
      // ถ้าเป็นโต๊ด ให้เพิ่มข้อมูลเลขสลับ
      if (bet.betType === '3ตัวโต๊ด') {
        const combinations = generateTodCombinations(bet.numbers);
        summary.set(bet.numbers, { amount: newAmount, combinations });
      } else {
        summary.set(bet.numbers, { amount: newAmount });
      }
    });
    
    return Array.from(summary.entries()).map(([number, data]) => ({
      number,
      amount: data.amount,
      combinations: data.combinations
    }));
  };
  
  const betTypes = [
    { key: '3ตัวเต็ง', label: '3ตัวตรง' },
    { key: '3ตัวโต๊ด', label: '3ตัวโต๊ด' },
    { key: '2ตัวบน', label: '2ตัวบน' },
    { key: '2ตัวล่าง', label: '2ตัวล่าง' }
  ];
  
  // รวมข้อมูลทั้งหมดเป็นตารางเดียว
  const allSummary = betTypes.flatMap(({ key, label }) => {
    const betsForType = groupedBets[key] || [];
    const summary = summarizeByNumber(betsForType);
    
    return summary.map(item => ({
      ...item,
      betType: label
    }));
  }).sort((a, b) => {
    // เรียงตามประเภทก่อน แล้วตามเลข
    const typeOrder = { '3ตัวตรง': 1, '3ตัวโต๊ด': 2, '2ตัวบน': 3, '2ตัวล่าง': 4 };
    const typeComparison = typeOrder[a.betType as keyof typeof typeOrder] - typeOrder[b.betType as keyof typeof typeOrder];
    if (typeComparison !== 0) return typeComparison;
    return parseInt(a.number) - parseInt(b.number);
  });

  const totalAllBets = allSummary.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <h2 className="text-2xl font-bold text-primary">สรุปเลขที่ซื้อ</h2>
        <p className="text-lg font-semibold text-muted-foreground mt-2">
          ยอดรวมทั้งหมด: {totalAllBets.toLocaleString()} บาท
        </p>
      </div>
      
      {allSummary.length > 0 ? (
        <div className="border-2 border-border rounded-lg overflow-hidden bg-background shadow-lg">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="h-12 px-4 text-center font-bold text-lg border-r border-border">
                  ประเภท
                </TableHead>
                <TableHead className="h-12 px-4 text-center font-bold text-lg border-r border-border">
                  เลข
                </TableHead>
                <TableHead className="h-12 px-4 text-center font-bold text-lg border-r border-border">
                  รายละเอียด
                </TableHead>
                <TableHead className="h-12 px-4 text-center font-bold text-lg">
                  จำนวนเงิน (บาท)
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allSummary.map(({ number, amount, combinations, betType }, index) => (
                <TableRow 
                  key={`${betType}-${number}`} 
                  className={`border-b border-border hover:bg-muted/30 ${
                    index % 2 === 0 ? 'bg-background' : 'bg-muted/10'
                  }`}
                >
                  <TableCell className="py-3 px-4 text-center border-r border-border">
                    <Badge 
                      variant="outline" 
                      className="px-3 py-1 text-sm font-medium bg-primary/10 text-primary border-primary/30"
                    >
                      {betType}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center border-r border-border">
                    <span className="font-mono text-xl font-bold text-primary">
                      {number}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center border-r border-border">
                    {combinations ? (
                      <div className="text-sm text-muted-foreground">
                        โต๊ด: {combinations.join(', ')}
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center">
                    <span className="text-lg font-bold text-green-600">
                      {amount.toLocaleString()}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="border-2 border-dashed border-border rounded-lg p-12 text-center bg-muted/20">
          <p className="text-xl text-muted-foreground">ยังไม่มีการแทงในรอบนี้</p>
        </div>
      )}
    </div>
  );
};

export default BetSummaryTable;