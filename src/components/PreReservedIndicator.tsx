
import { Badge } from '@/components/ui/badge';

interface PreReservedIndicatorProps {
  isPreReservedNumber?: boolean;
  isWinning?: boolean;
}

export default function PreReservedIndicator({ 
  isPreReservedNumber, 
  isWinning = false 
}: PreReservedIndicatorProps) {
  if (!isPreReservedNumber) return null;

  return (
    <Badge 
      variant="outline" 
      className={isWinning 
        ? "bg-green-100 text-green-800 border-green-300" 
        : "bg-blue-100 text-blue-800 border-blue-300"
      }
    >
      {isWinning ? "🎉 ก่อนออกเลขอั้น (รางวัลเต็ม)" : "ก่อนออกเลขอั้น"}
    </Badge>
  );
}
