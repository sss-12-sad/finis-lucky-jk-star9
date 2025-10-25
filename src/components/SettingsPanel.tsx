import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { BetRate, SpecialBetRate, Customer, BetLimit, GlobalLimit, ReservedNumbers } from '@/types/lottery';
import { Switch } from '@/components/ui/switch';
interface SettingsPanelProps {
  rates: BetRate;
  specialRates: SpecialBetRate;
  customers: Customer[];
  limits: BetLimit;
  globalLimits: GlobalLimit;
  reservedNumbers: ReservedNumbers;
  theme: 'light' | 'dark';
  onSaveRates: (rates: BetRate) => void;
  onSaveSpecialRates: (specialRates: SpecialBetRate) => void;
  onSaveCustomers: (customers: Customer[]) => void;
  onDeleteCustomer: (customerName: string) => void;
  onSaveLimits: (limits: BetLimit) => void;
  onDeleteSpecificLimit: (betType: keyof BetLimit, numbers: string) => void;
  onUpdateSpecificLimit: (betType: keyof BetLimit, numbers: string, newAmount: number) => void;
  onSaveGlobalLimits: (globalLimits: GlobalLimit) => void;
  onAddReservedNumber: (betType: keyof ReservedNumbers, numbers: string, payoutRate: number) => void;
  onDeleteReservedNumber: (betType: keyof ReservedNumbers, numbers: string) => void;
  onUpdateReservedNumber: (betType: keyof ReservedNumbers, numbers: string, payoutRate: number) => void;
  onSaveTheme: (theme: 'light' | 'dark') => void;
  onClearRound: () => void;
}
export default function SettingsPanel({
  rates,
  specialRates,
  customers,
  limits,
  globalLimits,
  reservedNumbers,
  theme,
  onSaveRates,
  onSaveSpecialRates,
  onSaveCustomers,
  onDeleteCustomer,
  onSaveLimits,
  onDeleteSpecificLimit,
  onUpdateSpecificLimit,
  onSaveGlobalLimits,
  onAddReservedNumber,
  onDeleteReservedNumber,
  onUpdateReservedNumber,
  onSaveTheme,
  onClearRound
}: SettingsPanelProps) {
  const [localRates, setLocalRates] = useState(rates);
  const [localSpecialRates, setLocalSpecialRates] = useState(specialRates);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    phone: '',
    details: ''
  });
  const [selectedBetType, setSelectedBetType] = useState<keyof BetLimit>('3ตัวเต็ง');
  const [limitNumbers, setLimitNumbers] = useState('');
  const [limitAmount, setLimitAmount] = useState('');
  const [localGlobalLimits, setLocalGlobalLimits] = useState(globalLimits);
  const [editingLimit, setEditingLimit] = useState<{
    betType: keyof BetLimit;
    numbers: string;
    amount: number;
  } | null>(null);

  // States สำหรับเลขอั้น
  const [reservedBetType, setReservedBetType] = useState<keyof ReservedNumbers>('3ตัวเต็ง');
  const [reservedNumbers_, setReservedNumbers_] = useState('');
  const [reservedPayoutRate, setReservedPayoutRate] = useState('50');
  const [editingReserved, setEditingReserved] = useState<{
    betType: keyof ReservedNumbers;
    numbers: string;
    payoutRate: number;
  } | null>(null);
  const {
    toast
  } = useToast();
  const handleDeleteCustomer = (customerName: string) => {
    if (confirm(`คุณแน่ใจหรือไม่ที่จะลบลูกค้า "${customerName}"?`)) {
      onDeleteCustomer(customerName);
      toast({
        title: "ลบลูกค้าสำเร็จ",
        description: `ลบ ${customerName} แล้ว`
      });
    }
  };
  const handleDeleteLimit = (betType: keyof BetLimit, numbers: string) => {
    if (confirm(`คุณแน่ใจหรือไม่ที่จะลบขีดจำกัด ${betType} เลข ${numbers}?`)) {
      onDeleteSpecificLimit(betType, numbers);
      toast({
        title: "ลบขีดจำกัดสำเร็จ",
        description: `ลบขีดจำกัด ${betType} เลข ${numbers} แล้ว`
      });
    }
  };
  const handleEditLimit = (betType: keyof BetLimit, numbers: string, currentAmount: number) => {
    setEditingLimit({
      betType,
      numbers,
      amount: currentAmount
    });
  };
  const handleSaveEditLimit = () => {
    if (editingLimit) {
      onUpdateSpecificLimit(editingLimit.betType, editingLimit.numbers, editingLimit.amount);
      toast({
        title: "แก้ไขขีดจำกัดสำเร็จ",
        description: `แก้ไขขีดจำกัด ${editingLimit.betType} เลข ${editingLimit.numbers} เป็น ${editingLimit.amount.toLocaleString()} บาท`
      });
      setEditingLimit(null);
    }
  };

  // ฟังก์ชันสำหรับเลขอั้น
  const handleAddReservedNumber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservedNumbers_.trim() || !reservedPayoutRate.trim()) {
      toast({
        title: "ข้อมูลไม่ครบถ้วน",
        description: "กรุณากรอกเลขและเปอร์เซ็นต์การจ่ายรางวัล",
        variant: "destructive"
      });
      return;
    }
    const payoutRate = parseInt(reservedPayoutRate);
    if (isNaN(payoutRate) || payoutRate <= 0 || payoutRate > 100) {
      toast({
        title: "เปอร์เซ็นต์ไม่ถูกต้อง",
        description: "กรุณากรอกเปอร์เซ็นต์ระหว่าง 1-100",
        variant: "destructive"
      });
      return;
    }
    onAddReservedNumber(reservedBetType, reservedNumbers_.trim(), payoutRate);
    toast({
      title: "เพิ่มเลขอั้นสำเร็จ",
      description: `เพิ่มเลขอั้น ${reservedBetType} เลข ${reservedNumbers_.trim()} จ่าย ${payoutRate}%`
    });
    setReservedNumbers_('');
    setReservedPayoutRate('50');
  };
  const handleEditReservedNumber = (betType: keyof ReservedNumbers, numbers: string, currentRate: number) => {
    setEditingReserved({
      betType,
      numbers,
      payoutRate: currentRate
    });
  };
  const handleSaveEditReserved = () => {
    if (editingReserved) {
      onUpdateReservedNumber(editingReserved.betType, editingReserved.numbers, editingReserved.payoutRate);
      toast({
        title: "แก้ไขเลขอั้นสำเร็จ",
        description: `แก้ไขเลขอั้น ${editingReserved.betType} เลข ${editingReserved.numbers} เป็น ${editingReserved.payoutRate}%`
      });
      setEditingReserved(null);
    }
  };
  const handleDeleteReservedNumber = (betType: keyof ReservedNumbers, numbers: string) => {
    if (confirm(`คุณแน่ใจหรือไม่ที่จะลบเลขอั้น ${betType} เลข ${numbers}?`)) {
      onDeleteReservedNumber(betType, numbers);
      toast({
        title: "ลบเลขอั้นสำเร็จ",
        description: `ลบเลขอั้น ${betType} เลข ${numbers} แล้ว`
      });
    }
  };
  const handleSaveRates = () => {
    onSaveRates(localRates);
    toast({
      title: "บันทึกอัตราต่อรองสำเร็จ",
      description: "อัตราต่อรองได้รับการอัปเดตแล้ว"
    });
  };
  const handleSaveSpecialRates = () => {
    onSaveSpecialRates(localSpecialRates);
    toast({
      title: "บันทึกอัตราพิเศษสำเร็จ",
      description: "อัตราพิเศษได้รับการอัปเดตแล้ว"
    });
  };
  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomer.name.trim()) {
      toast({
        title: "ข้อมูลไม่ครบถ้วน",
        description: "กรุณากรอกชื่อลูกค้า",
        variant: "destructive"
      });
      return;
    }
    const customer: Customer = {
      name: newCustomer.name.trim(),
      phone: newCustomer.phone.trim(),
      details: newCustomer.details.trim()
    };
    const existingIndex = customers.findIndex(c => c.name === customer.name);
    let updatedCustomers: Customer[];
    if (existingIndex >= 0) {
      updatedCustomers = customers.map((c, i) => i === existingIndex ? customer : c);
      toast({
        title: "อัปเดตลูกค้าสำเร็จ",
        description: `อัปเดตข้อมูล ${customer.name} แล้ว`
      });
    } else {
      updatedCustomers = [...customers, customer];
      toast({
        title: "เพิ่มลูกค้าสำเร็จ",
        description: `เพิ่ม ${customer.name} แล้ว`
      });
    }
    onSaveCustomers(updatedCustomers);
    setNewCustomer({
      name: '',
      phone: '',
      details: ''
    });
  };
  const handleSetLimit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!limitNumbers.trim() || !limitAmount.trim()) {
      toast({
        title: "ข้อมูลไม่ครบถ้วน",
        description: "กรุณากรอกเลขและจำนวนเงินจำกัด",
        variant: "destructive"
      });
      return;
    }
    const amount = parseInt(limitAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "จำนวนเงินไม่ถูกต้อง",
        description: "กรุณากรอกจำนวนเงินที่ถูกต้อง",
        variant: "destructive"
      });
      return;
    }
    const key = `${selectedBetType}-${limitNumbers.trim()}`;
    const newLimits = {
      ...limits,
      [selectedBetType]: {
        ...limits[selectedBetType],
        [limitNumbers.trim()]: amount
      }
    };
    onSaveLimits(newLimits);
    toast({
      title: "ตั้งขีดจำกัดสำเร็จ",
      description: `ตั้งขีดจำกัด ${selectedBetType} เลข ${limitNumbers.trim()} จำนวน ${amount.toLocaleString()} บาท`
    });
    setLimitNumbers('');
    setLimitAmount('');
  };
  const handleSaveGlobalLimits = () => {
    onSaveGlobalLimits(localGlobalLimits);
    toast({
      title: "บันทึกขีดจำกัดทั่วไปสำเร็จ",
      description: "ขีดจำกัดทั่วไปได้รับการอัปเดตแล้ว"
    });
  };
  const handleClearRound = () => {
    if (confirm('คุณแน่ใจหรือไม่ที่จะเคลียร์งวดล่าสุด? ข้อมูลการแทงและผลรางวัลจะหายไปทั้งหมด')) {
      onClearRound();
      toast({
        title: "เคลียร์งวดสำเร็จ",
        description: "ข้อมูลงวดล่าสุดได้รับการล้างแล้ว"
      });
    }
  };
  return <div className="space-y-6">
      <h2 className="text-2xl font-bold">การตั้งค่า</h2>
      
      <Tabs defaultValue="rates" className="w-full">
        <TabsList className="grid w-full grid-cols-6 mx-0 px-0 my-0 py-0">
          <TabsTrigger value="rates">อัตราจ่าย</TabsTrigger>
          
          <TabsTrigger value="limits">จำกัด</TabsTrigger>
          <TabsTrigger value="reserved">เลขอั้น</TabsTrigger>
          
          <TabsTrigger value="system">ระบบ</TabsTrigger>
        </TabsList>

        <TabsContent value="rates">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>ตั้งอัตราต่อรองปกติ</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="rate3ตัวเต็ง">3ตัวเต็ง (1 ต่อ ?)</Label>
                    <Input id="rate3ตัวเต็ง" type="number" value={localRates['3ตัวเต็ง']} onChange={e => setLocalRates({
                    ...localRates,
                    '3ตัวเต็ง': parseInt(e.target.value) || 0
                  })} />
                  </div>
                  <div>
                    <Label htmlFor="rate3ตัวโต๊ด">3ตัวโต๊ด (1 ต่อ ?)</Label>
                    <Input id="rate3ตัวโต๊ด" type="number" value={localRates['3ตัวโต๊ด']} onChange={e => setLocalRates({
                    ...localRates,
                    '3ตัวโต๊ด': parseInt(e.target.value) || 0
                  })} />
                  </div>
                  <div>
                    <Label htmlFor="rate2ตัวบน">2ตัวบน (1 ต่อ ?)</Label>
                    <Input id="rate2ตัวบน" type="number" value={localRates['2ตัวบน']} onChange={e => setLocalRates({
                    ...localRates,
                    '2ตัวบน': parseInt(e.target.value) || 0
                  })} />
                  </div>
                  <div>
                    <Label htmlFor="rate2ตัวล่าง">2ตัวล่าง (1 ต่อ ?)</Label>
                    <Input id="rate2ตัวล่าง" type="number" value={localRates['2ตัวล่าง']} onChange={e => setLocalRates({
                    ...localRates,
                    '2ตัวล่าง': parseInt(e.target.value) || 0
                  })} />
                  </div>
                </div>
                <Button onClick={handleSaveRates} className="w-full">บันทึกอัตราปกติ</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>ตั้งอัตราต่อรองพิเศษ</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="specialRate3ตัวเต็ง">3ตัวเต็ง (1 ต่อ ?)</Label>
                    <Input id="specialRate3ตัวเต็ง" type="number" value={localSpecialRates['3ตัวเต็ง']} onChange={e => setLocalSpecialRates({
                    ...localSpecialRates,
                    '3ตัวเต็ง': parseInt(e.target.value) || 0
                  })} />
                  </div>
                  <div>
                    <Label htmlFor="specialRate3ตัวโต๊ด">3ตัวโต๊ด (1 ต่อ ?)</Label>
                    <Input id="specialRate3ตัวโต๊ด" type="number" value={localSpecialRates['3ตัวโต๊ด']} onChange={e => setLocalSpecialRates({
                    ...localSpecialRates,
                    '3ตัวโต๊ด': parseInt(e.target.value) || 0
                  })} />
                  </div>
                  <div>
                    <Label htmlFor="specialRate2ตัวบน">2ตัวบน (1 ต่อ ?)</Label>
                    <Input id="specialRate2ตัวบน" type="number" value={localSpecialRates['2ตัวบน']} onChange={e => setLocalSpecialRates({
                    ...localSpecialRates,
                    '2ตัวบน': parseInt(e.target.value) || 0
                  })} />
                  </div>
                  <div>
                    <Label htmlFor="specialRate2ตัวล่าง">2ตัวล่าง (1 ต่อ ?)</Label>
                    <Input id="specialRate2ตัวล่าง" type="number" value={localSpecialRates['2ตัวล่าง']} onChange={e => setLocalSpecialRates({
                    ...localSpecialRates,
                    '2ตัวล่าง': parseInt(e.target.value) || 0
                  })} />
                  </div>
                </div>
                <Button onClick={handleSaveSpecialRates} className="w-full">บันทึกอัตราพิเศษ</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="customers">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>เพิ่ม/แก้ไขลูกค้า</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddCustomer} className="space-y-4">
                  <div>
                    <Label htmlFor="customerName">ชื่อลูกค้า</Label>
                    <Input id="customerName" value={newCustomer.name} onChange={e => setNewCustomer({
                    ...newCustomer,
                    name: e.target.value
                  })} placeholder="ชื่อลูกค้า" />
                  </div>
                  <div>
                    <Label htmlFor="customerPhone">เบอร์โทร</Label>
                    <Input id="customerPhone" value={newCustomer.phone} onChange={e => setNewCustomer({
                    ...newCustomer,
                    phone: e.target.value
                  })} placeholder="เบอร์โทร" />
                  </div>
                  <div>
                    <Label htmlFor="customerDetails">รายละเอียดเพิ่มเติม</Label>
                    <Textarea id="customerDetails" value={newCustomer.details} onChange={e => setNewCustomer({
                    ...newCustomer,
                    details: e.target.value
                  })} placeholder="รายละเอียดเพิ่มเติม" />
                  </div>
                  <Button type="submit" className="w-full">
                    บันทึกลูกค้า
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>รายการลูกค้า</CardTitle>
              </CardHeader>
              <CardContent>
                {customers.length === 0 ? <p className="text-muted-foreground text-center">ยังไม่มีข้อมูลลูกค้า</p> : <div className="space-y-2 max-h-60 overflow-y-auto">
                    {customers.map((customer, index) => <div key={index} className="p-3 bg-muted rounded-lg flex justify-between items-start">
                        <div className="flex-1">
                          <div className="font-medium">{customer.name}</div>
                          {customer.phone && <div className="text-sm text-muted-foreground">โทร: {customer.phone}</div>}
                          {customer.details && <div className="text-sm text-muted-foreground">{customer.details}</div>}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => handleDeleteCustomer(customer.name)} className="ml-2 text-destructive hover:text-destructive-foreground hover:bg-destructive">
                          ลบ
                        </Button>
                      </div>)}
                  </div>}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="limits">
          <div className="space-y-6">
            {/* ระบบจำกัดยอดเฉพาะเลข */}
            <Card>
              <CardHeader>
                <CardTitle>จำกัดยอดรับแทงเฉพาะเลข</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleSetLimit} className="space-y-4">
                  <div>
                    <Label>ประเภทการแทง</Label>
                    <select className="w-full p-2 border rounded" value={selectedBetType} onChange={e => setSelectedBetType(e.target.value as keyof BetLimit)}>
                      <option value="3ตัวเต็ง">3ตัวเต็ง</option>
                      <option value="3ตัวโต๊ด">3ตัวโต๊ด</option>
                      <option value="2ตัวบน">2ตัวบน</option>
                      <option value="2ตัวล่าง">2ตัวล่าง</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="limitNumbers">เลข</Label>
                    <Input id="limitNumbers" value={limitNumbers} onChange={e => setLimitNumbers(e.target.value)} placeholder={selectedBetType.includes('3ตัว') ? "เลข 3 หลัก" : "เลข 2 หลัก"} maxLength={selectedBetType.includes('3ตัว') ? 3 : 2} />
                  </div>
                  <div>
                    <Label htmlFor="limitAmount">ยอดจำกัด (บาท)</Label>
                    <Input id="limitAmount" type="number" value={limitAmount} onChange={e => setLimitAmount(e.target.value)} placeholder="ยอดจำกัด" />
                  </div>
                  <Button type="submit" className="w-full">
                    ตั้งขีดจำกัดเฉพาะเลข
                  </Button>
                </form>
                
                <div className="mt-6">
                  <h4 className="font-medium mb-2">ขีดจำกัดเฉพาะเลข:</h4>
                  {Object.entries(limits).some(([betType, limitObj]) => Object.keys(limitObj).length > 0) ? <div className="space-y-2 max-h-40 overflow-y-auto">
                      {Object.entries(limits).map(([betType, limitObj]) => Object.entries(limitObj).map(([numbers, amount]) => <div key={`${betType}-${numbers}`} className="text-sm p-2 bg-muted rounded flex justify-between items-center">
                            <span>{betType} เลข {numbers}: {amount.toLocaleString()} บาท</span>
                            <div className="flex gap-1">
                               <Button variant="outline" size="sm" onClick={() => handleEditLimit(betType as keyof BetLimit, numbers, amount as number)} className="px-2 py-1 text-xs">
                                แก้ไข
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => handleDeleteLimit(betType as keyof BetLimit, numbers)} className="px-2 py-1 text-xs text-destructive hover:text-destructive-foreground hover:bg-destructive">
                                ลบ
                              </Button>
                            </div>
                          </div>))}
                    </div> : <p className="text-sm text-muted-foreground">ยังไม่มีขีดจำกัดเฉพาะเลข</p>}
                </div>

                {/* Dialog สำหรับแก้ไขขีดจำกัด */}
                {editingLimit && <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-background p-6 rounded-lg w-96">
                      <h3 className="text-lg font-medium mb-4">แก้ไขขีดจำกัด</h3>
                      <div className="space-y-4">
                        <div>
                          <Label>ประเภท: {editingLimit.betType}</Label>
                        </div>
                        <div>
                          <Label>เลข: {editingLimit.numbers}</Label>
                        </div>
                        <div>
                          <Label htmlFor="editAmount">ยอดจำกัดใหม่ (บาท)</Label>
                          <Input id="editAmount" type="number" value={editingLimit.amount} onChange={e => setEditingLimit({
                        ...editingLimit,
                        amount: parseInt(e.target.value) || 0
                      })} />
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button onClick={handleSaveEditLimit} className="flex-1">
                          บันทึก
                        </Button>
                        <Button variant="outline" onClick={() => setEditingLimit(null)} className="flex-1">
                          ยกเลิก
                        </Button>
                      </div>
                    </div>
                  </div>}
              </CardContent>
            </Card>

            {/* ระบบจำกัดยอดทั่วไป */}
            <Card>
              <CardHeader>
                <CardTitle>จำกัดยอดรับแทงทั่วไป (ทุกเลข)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground mb-4">
                  ตั้งขีดจำกัดสำหรับทุกเลขในประเภทการแทงนั้นๆ (ใช้เมื่อไม่มีขีดจำกัดเฉพาะเลข)
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="global3ตัวเต็ง">3ตัวเต็ง (บาท)</Label>
                    <Input id="global3ตัวเต็ง" type="number" value={localGlobalLimits['3ตัวเต็ง']} onChange={e => setLocalGlobalLimits({
                    ...localGlobalLimits,
                    '3ตัวเต็ง': parseInt(e.target.value) || 0
                  })} placeholder="0 = ไม่จำกัด" />
                  </div>
                  <div>
                    <Label htmlFor="global3ตัวโต๊ด">3ตัวโต๊ด (บาท)</Label>
                    <Input id="global3ตัวโต๊ด" type="number" value={localGlobalLimits['3ตัวโต๊ด']} onChange={e => setLocalGlobalLimits({
                    ...localGlobalLimits,
                    '3ตัวโต๊ด': parseInt(e.target.value) || 0
                  })} placeholder="0 = ไม่จำกัด" />
                  </div>
                  <div>
                    <Label htmlFor="global2ตัวบน">2ตัวบน (บาท)</Label>
                    <Input id="global2ตัวบน" type="number" value={localGlobalLimits['2ตัวบน']} onChange={e => setLocalGlobalLimits({
                    ...localGlobalLimits,
                    '2ตัวบน': parseInt(e.target.value) || 0
                  })} placeholder="0 = ไม่จำกัด" />
                  </div>
                  <div>
                    <Label htmlFor="global2ตัวล่าง">2ตัวล่าง (บาท)</Label>
                    <Input id="global2ตัวล่าง" type="number" value={localGlobalLimits['2ตัวล่าง']} onChange={e => setLocalGlobalLimits({
                    ...localGlobalLimits,
                    '2ตัวล่าง': parseInt(e.target.value) || 0
                  })} placeholder="0 = ไม่จำกัด" />
                  </div>
                </div>
                <Button onClick={handleSaveGlobalLimits} className="w-full">
                  บันทึกขีดจำกัดทั่วไป
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reserved">
          <Card>
            <CardHeader>
              <CardTitle>เลขอั้น</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground mb-4">
                เลขอั้นจะจ่ายรางวัลตามเปอร์เซ็นต์ที่กำหนด (ค่าเริ่มต้น 50%)
              </p>
              
              <form onSubmit={handleAddReservedNumber} className="space-y-4">
                <div>
                  <Label>ประเภทการแทง</Label>
                  <select className="w-full p-2 border rounded" value={reservedBetType} onChange={e => setReservedBetType(e.target.value as keyof ReservedNumbers)}>
                    <option value="3ตัวเต็ง">3ตัวเต็ง</option>
                    <option value="3ตัวโต๊ด">3ตัวโต๊ด</option>
                    <option value="2ตัวบน">2ตัวบน</option>
                    <option value="2ตัวล่าง">2ตัวล่าง</option>
                  </select>
                </div>
                
                <div>
                  <Label htmlFor="reservedNumbers">เลข</Label>
                  <Input id="reservedNumbers" value={reservedNumbers_} onChange={e => setReservedNumbers_(e.target.value)} placeholder={reservedBetType.includes('3ตัว') ? "เลข 3 หลัก" : "เลข 2 หลัก"} maxLength={reservedBetType.includes('3ตัว') ? 3 : 2} />
                </div>
                
                <div>
                  <Label htmlFor="payoutRate">เปอร์เซ็นต์การจ่ายรางวัล (%)</Label>
                  <Input id="payoutRate" type="number" value={reservedPayoutRate} onChange={e => setReservedPayoutRate(e.target.value)} placeholder="50" min="1" max="100" />
                </div>
                
                <Button type="submit" className="w-full">
                  เพิ่มเลขอั้น
                </Button>
              </form>

              <div className="mt-6">
                <h4 className="font-medium mb-2">รายการเลขอั้น:</h4>
                {Object.entries(reservedNumbers).some(([betType, numberObj]) => Object.keys(numberObj).length > 0) ? <div className="space-y-2 max-h-40 overflow-y-auto">
                    {Object.entries(reservedNumbers).map(([betType, numberObj]) => Object.entries(numberObj).map(([numbers, rate]) => <div key={`${betType}-${numbers}`} className="text-sm p-2 bg-orange-50 border border-orange-200 rounded flex justify-between items-center">
                          <span>{betType} เลข {numbers}: จ่าย {String(rate)}%</span>
                          <div className="flex gap-1">
                            <Button variant="outline" size="sm" onClick={() => handleEditReservedNumber(betType as keyof ReservedNumbers, numbers, rate as number)} className="px-2 py-1 text-xs">
                              แก้ไข
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleDeleteReservedNumber(betType as keyof ReservedNumbers, numbers)} className="px-2 py-1 text-xs text-destructive hover:text-destructive-foreground hover:bg-destructive">
                              ลบ
                            </Button>
                          </div>
                        </div>))}
                  </div> : <p className="text-sm text-muted-foreground">ยังไม่มีเลขอั้น</p>}
              </div>

              {/* Dialog สำหรับแก้ไขเลขอั้น */}
              {editingReserved && <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                  <div className="bg-background p-6 rounded-lg w-96">
                    <h3 className="text-lg font-medium mb-4">แก้ไขเลขอั้น</h3>
                    <div className="space-y-4">
                      <div>
                        <Label>ประเภท: {editingReserved.betType}</Label>
                      </div>
                      <div>
                        <Label>เลข: {editingReserved.numbers}</Label>
                      </div>
                      <div>
                        <Label htmlFor="editPayoutRate">เปอร์เซ็นต์การจ่ายรางวัล (%)</Label>
                        <Input id="editPayoutRate" type="number" value={editingReserved.payoutRate} onChange={e => setEditingReserved({
                      ...editingReserved,
                      payoutRate: parseInt(e.target.value) || 50
                    })} min="1" max="100" />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button onClick={handleSaveEditReserved} className="flex-1">
                        บันทึก
                      </Button>
                      <Button variant="outline" onClick={() => setEditingReserved(null)} className="flex-1">
                        ยกเลิก
                      </Button>
                    </div>
                  </div>
                </div>}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle>การจัดการระบบ</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="font-medium text-yellow-800 mb-2">เคลียร์งวดล่าสุด</h4>
                  <p className="text-sm text-yellow-700 mb-3">
                    จะลบข้อมูลการแทงและผลรางวัลของงวดปัจจุบันทั้งหมด 
                    แต่จะเก็บข้อมูลลูกค้า อัตราต่อรอง และขีดจำกัดไว้
                  </p>
                  <Button onClick={handleClearRound} variant="destructive" className="w-full">
                    เคลียร์งวดล่าสุด
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>;
}