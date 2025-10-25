import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { LotteryBet } from '@/types/lottery';
import { Edit } from 'lucide-react';

interface EditBetDialogProps {
  bet: LotteryBet;
  onUpdateBet: (betId: string, updatedBet: Partial<LotteryBet>) => void;
}

export default function EditBetDialog({ bet, onUpdateBet }: EditBetDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [editForm, setEditForm] = useState({ numbers: bet.numbers, amount: bet.amount.toString() });

  const handleSaveEdit = () => {
    const amount = parseInt(editForm.amount);
    if (isNaN(amount) || amount <= 0) return;

    onUpdateBet(bet.id, {
      numbers: editForm.numbers,
      amount
    });
    
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      setEditForm({ numbers: bet.numbers, amount: bet.amount.toString() });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>แก้ไขบิล</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">เลข</label>
            <Input
              value={editForm.numbers}
              onChange={(e) => setEditForm({...editForm, numbers: e.target.value})}
              maxLength={bet.betType.includes('3ตัว') ? 3 : 2}
            />
          </div>
          <div>
            <label className="text-sm font-medium">จำนวนเงิน</label>
            <Input
              type="number"
              value={editForm.amount}
              onChange={(e) => setEditForm({...editForm, amount: e.target.value})}
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSaveEdit} className="flex-1">
              บันทึก
            </Button>
            <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">
              ยกเลิก
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}