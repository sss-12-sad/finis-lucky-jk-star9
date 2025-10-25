import { CustomerSummary } from '@/types/lottery';
import { generateTodCombinations } from './lotteryUtils';

export const generateTextSummary = (summaries: CustomerSummary[]) => {
  const currentDate = new Date();
  const dateStr = currentDate.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  let text = `=== สรุปยอดการแทง ณ วันที่ ${dateStr} ===\n\n`;

  // สรุปยอดแต่ละเลข
  const numberMap = new Map<string, {
    number: string;
    betType: string;
    totalAmount: number;
    customerCount: number;
    customers: Set<string>;
  }>();

  summaries.forEach(summary => {
    summary.bets.forEach(bet => {
      const key = `${bet.betType}-${bet.numbers}`;
      if (!numberMap.has(key)) {
        numberMap.set(key, {
          number: bet.numbers,
          betType: bet.betType,
          totalAmount: 0,
          customerCount: 0,
          customers: new Set()
        });
      }
      const entry = numberMap.get(key)!;
      entry.totalAmount += bet.amount;
      entry.customers.add(bet.customerName);
      entry.customerCount = entry.customers.size;
    });
  });

  const numberSummary = Array.from(numberMap.values()).sort((a, b) => {
    const typeOrder = {
      '3ตัวเต็ง': 1,
      '3ตัวโต๊ด': 2,
      '2ตัวบน': 3,
      '2ตัวล่าง': 4
    };
    const typeComparison = typeOrder[a.betType as keyof typeof typeOrder] - typeOrder[b.betType as keyof typeof typeOrder];
    if (typeComparison !== 0) {
      return typeComparison;
    }
    return parseInt(a.number) - parseInt(b.number);
  });

  text += "=== สรุปยอดแต่ละเลข ===\n";
  text += "ประเภท\t\tเลข\t\tยอดรวม\t\tจำนวนคน\n";
  text += "----------------------------------------\n";

  numberSummary.forEach(item => {
    text += `${item.betType}\t${item.number}`;
    if (item.betType === '3ตัวโต๊ด') {
      text += ` (${generateTodCombinations(item.number).join(', ')})`;
    }
    text += `\t${item.totalAmount.toLocaleString()} บาท\t${item.customerCount} คน\n`;
  });

  text += "\n=== สรุปยอดลูกค้า ===\n";
  
  const sortedSummaries = summaries.sort((a, b) => b.netResult - a.netResult);
  
  sortedSummaries.forEach(summary => {
    text += `\n--- ${summary.customerName} ---\n`;
    text += `ยอดแทงรวม: ${summary.totalBet.toLocaleString()} บาท\n`;
    text += `ยอดชนะรวม: ${summary.totalWin.toLocaleString()} บาท\n`;
    text += `ผลสุทธิ: ${summary.netResult > 0 ? '+' : ''}${summary.netResult.toLocaleString()} บาท\n`;
    
    text += "\nรายการแทง:\n";
    const betTypes = ['3ตัวเต็ง', '3ตัวโต๊ด', '2ตัวบน', '2ตัวล่าง'];
    
    betTypes.forEach(betType => {
      const betsOfType = summary.bets.filter(bet => bet.betType === betType);
      if (betsOfType.length > 0) {
        text += `  ${betType}:\n`;
        betsOfType.sort((a, b) => parseInt(a.numbers) - parseInt(b.numbers)).forEach(bet => {
          const winning = summary.winnings.find(w => w.id === bet.id);
          text += `    ${bet.numbers} - ${bet.amount.toLocaleString()} บาท`;
          if (winning) {
            text += ` (ชนะ: ${winning.winAmount.toLocaleString()} บาท)`;
          }
          text += '\n';
        });
      }
    });
  });

  // สรุปรวม
  const totalBets = summaries.reduce((sum, s) => sum + s.totalBet, 0);
  const totalWins = summaries.reduce((sum, s) => sum + s.totalWin, 0);
  const netTotal = summaries.reduce((sum, s) => sum + s.netResult, 0);

  text += "\n=== สรุปรวมทั้งหมด ===\n";
  text += `ยอดแทงรวมทั้งหมด: ${totalBets.toLocaleString()} บาท\n`;
  text += `ยอดจ่ายรางวัลรวม: ${totalWins.toLocaleString()} บาท\n`;
  text += `ผลสุทธิรวม (เจ้ามือ): ${netTotal > 0 ? '+' : ''}${netTotal.toLocaleString()} บาท\n`;

  return text;
};

export const downloadTextSummary = (summaries: CustomerSummary[]) => {
  const textContent = generateTextSummary(summaries);
  const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  
  const currentDate = new Date();
  const dateStr = currentDate.toISOString().split('T')[0];
  const timeStr = currentDate.toTimeString().split(' ')[0].replace(/:/g, '-');
  
  link.download = `สรุปยอดการแทง_${dateStr}_${timeStr}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};