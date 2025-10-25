
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CustomerSummary, ReservedNumbers } from '@/types/lottery';
import { generateTodCombinations } from '@/utils/lotteryUtils';
import PreReservedIndicator from './PreReservedIndicator';

interface NumberSummaryTableProps {
  summaries: CustomerSummary[];
}

export default function NumberSummaryTable({
  summaries
}: NumberSummaryTableProps) {
  const getBetTypeColor = (betType: string) => {
    switch (betType) {
      case '3ตัวเต็ง':
        return 'bg-red-100 text-red-800';
      case '3ตัวโต๊ด':
        return 'bg-blue-100 text-blue-800';
      case '2ตัวบน':
        return 'bg-green-100 text-green-800';
      case '2ตัวล่าง':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getBetTypeSummary = () => {
    const betTypes = ['3ตัวเต็ง', '3ตัวโต๊ด', '2ตัวบน', '2ตัวล่าง'] as const;
    
    return betTypes.map(betType => {
      let totalAmount = 0;
      let customerCount = 0;
      const customers = new Set<string>();

      summaries.forEach(summary => {
        summary.bets.forEach(bet => {
          if (bet.betType === betType) {
            totalAmount += bet.amount;
            customers.add(bet.customerName);
          }
        });
      });

      customerCount = customers.size;

      return {
        betType,
        totalAmount,
        customerCount
      };
    });
  };

  if (summaries.length === 0) return null;

  return (
    <Card className="border-2 border-blue-200">
      <CardHeader>
        <CardTitle className="text-center text-blue-700">สรุปยอด</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* แถวแรก: 3ตัวเต็ง และ 3ตัวโต๊ด */}
          <div className="grid grid-cols-2 gap-4">
            {getBetTypeSummary().slice(0, 2).map(item => (
              <div key={item.betType} className="border rounded-lg p-4 space-y-3 bg-white shadow-sm">
                {/* ประเภท */}
                <div className="flex justify-center">
                  <Badge variant="outline" className={getBetTypeColor(item.betType)}>
                    {item.betType}
                  </Badge>
                </div>
                
                {/* จำนวนคน */}
                <div className="text-center">
                  <div className="text-sm text-gray-600">จำนวนคน</div>
                  <div className="font-bold text-lg text-blue-600">{item.customerCount} คน</div>
                </div>

                {/* ยอดรวม */}
                <div className="text-center border-t pt-2">
                  <div className="text-sm text-gray-600">ยอดรวม (บาท)</div>
                  <div className="font-bold text-xl text-green-600">
                    {item.totalAmount.toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* แถวสอง: 2ตัวบน และ 2ตัวล่าง */}
          <div className="grid grid-cols-2 gap-4">
            {getBetTypeSummary().slice(2, 4).map(item => (
              <div key={item.betType} className="border rounded-lg p-4 space-y-3 bg-white shadow-sm">
                {/* ประเภท */}
                <div className="flex justify-center">
                  <Badge variant="outline" className={getBetTypeColor(item.betType)}>
                    {item.betType}
                  </Badge>
                </div>
                
                {/* จำนวนคน */}
                <div className="text-center">
                  <div className="text-sm text-gray-600">จำนวนคน</div>
                  <div className="font-bold text-lg text-blue-600">{item.customerCount} คน</div>
                </div>

                {/* ยอดรวม */}
                <div className="text-center border-t pt-2">
                  <div className="text-sm text-gray-600">ยอดรวม (บาท)</div>
                  <div className="font-bold text-xl text-green-600">
                    {item.totalAmount.toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
