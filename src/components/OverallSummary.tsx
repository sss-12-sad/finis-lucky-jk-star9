import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CustomerSummary } from '@/types/lottery';

interface OverallSummaryProps {
  summaries: CustomerSummary[];
}

export default function OverallSummary({
  summaries
}: OverallSummaryProps) {
  if (summaries.length === 0) return null;

  const totalBet = summaries.reduce((sum, s) => sum + s.totalBet, 0);
  const totalWin = summaries.reduce((sum, s) => sum + s.totalWin, 0);
  const netResult = summaries.reduce((sum, s) => sum + s.netResult, 0);

  return (
    <Card className="border-2 border-primary">
      <CardHeader>
        <CardTitle className="text-center text-lg font-bold">สรุปยอด</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-b-2">
              <TableHead className="text-center font-bold text-foreground">รายการ</TableHead>
              <TableHead className="text-center font-bold text-foreground">จำนวนเงิน (บาท)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="table-row-hover">
              <TableCell className="text-center font-medium">ยอดแทงทั้งหมด</TableCell>
              <TableCell className="text-center font-bold text-lg">
                {totalBet.toLocaleString()}
              </TableCell>
            </TableRow>
            <TableRow className="table-row-hover">
              <TableCell className="text-center font-medium">ยอดจ่ายรางวัล</TableCell>
              <TableCell className="text-center font-bold text-lg text-red-600">
                {totalWin.toLocaleString()}
              </TableCell>
            </TableRow>
            <TableRow className="table-row-hover border-t-2">
              <TableCell className="text-center font-bold">ผลเจ้ามือ</TableCell>
              <TableCell className={`text-center font-bold text-xl ${netResult > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {netResult > 0 ? '+' : ''}{netResult.toLocaleString()}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}