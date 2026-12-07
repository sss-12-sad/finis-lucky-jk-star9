import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { LotteryBet } from '@/types/lottery';
import { Edit } from 'lucide-react';

interface EditBetDialogProps {
  bet: LotteryBet;
  onUpdateBet: (betId: string, updatedBet: Partial<LotteryBet>) => void;
  linkedBets?: LotteryBet[];
}

export default function EditBetDialog({ bet, onUpdateBet, linkedBets = [] }: EditBetDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const linked = linkedBets.filter(item => item.id !== bet.id && item.entryGroupId && item.entryGroupId === bet.entryGroupId);
  const [applyToLinked, setApplyToLinked] = useState(false);
  const [editForm, setEditForm] = useState({ numbers: bet.numbers, amount: bet.amount.toString(), linkedNumbers: '', linkedAmount: '' });

  const handleSaveEdit = () => {
    const amount = parseInt(editForm.amount);
    if (isNaN(amount) || amount <= 0) return;

    onUpdateBet(bet.id, {
      numbers: editForm.numbers,
      amount
    });
    if (applyToLinked) {
      const linkedAmount = parseInt(editForm.linkedAmount);
      if (linked.length && editForm.linkedNumbers && Number.isFinite(linkedAmount) && linkedAmount > 0) {
        linked.forEach(item => onUpdateBet(item.id, { numbers: editForm.linkedNumbers, amount: linkedAmount }));
      }
    }
    
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      const firstLinked = linked[0];
      setEditForm({ numbers: bet.numbers, amount: bet.amount.toString(), linkedNumbers: firstLinked?.numbers || bet.numbers, linkedAmount: firstLinked?.amount.toString() || bet.amount.toString() });
      setApplyToLinked(false);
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
          {linked.length > 0 && (
            <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={applyToLinked} onChange={e => setApplyToLinked(e.target.checked)} />
                แก้รายการคู่ ({linked.map(item => item.betType).join(' + ')}) พร้อมกัน
              </label>
              {applyToLinked && <>
                <div><label className="text-sm font-medium">เลขของรายการคู่</label><Input value={editForm.linkedNumbers} onChange={e => setEditForm({ ...editForm, linkedNumbers: e.target.value })} maxLength={linked[0].betType.includes('3ตัว') ? 3 : 2} /></div>
                <div><label className="text-sm font-medium">จำนวนเงินของรายการคู่</label><Input type="number" value={editForm.linkedAmount} onChange={e => setEditForm({ ...editForm, linkedAmount: e.target.value })} /></div>
              </>}
            </div>
          )}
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
