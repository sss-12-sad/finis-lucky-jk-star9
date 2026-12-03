# Architecture Blueprint

## ภาพรวม

เว็บนี้เป็นระบบบันทึกโพย/ยอดหวยที่ทำงานฝั่ง browser เป็นหลัก ข้อมูลธุรกิจถูกเก็บไว้ใน `localStorage` ของ browser แต่ละเครื่อง ไม่มีฐานข้อมูล server ที่พบในโค้ดชุดนี้

```text
ผู้ใช้
  ↓
React UI (src/components, src/pages)
  ↓
App state / business actions
  ↓
useLotteryStorage()
  ↓
localStorage ของ browser
```

## เทคโนโลยี

- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui และ Radix UI
- React Router
- Recharts
- `localStorage` เป็น persistent storage หลัก
- ทดสอบ/พัฒนาโดย Lovable และ GitHub sync

## โครงสร้างโฟลเดอร์สำคัญ

```text
src/
├── App.tsx                  # จุดประกอบหน้าหลักและ routing
├── main.tsx                 # entry point ของ React
├── pages/                   # ระดับหน้าเว็บ
├── components/              # ส่วน UI และฟอร์ม
├── hooks/
│   └── useLotteryStorage.ts # state + อ่าน/เขียน localStorage
├── types/
│   └── lottery.ts           # TypeScript data contracts
├── utils/
│   ├── lotteryUtils.ts      # กฎคำนวณ/ตรวจเลข
│   └── summaryDownload.ts   # ส่งออกสรุป
└── index.css                # global styles
```

## รูปแบบข้อมูลหลัก

ประกาศ type อยู่ใน `src/types/lottery.ts`:

- `LotteryBet` — รายการแทง: ลูกค้า ประเภทเลข เลข จำนวนเงิน เวลา
- `LotteryResult` — ผลรางวัล
- `BetRate` / `SpecialBetRate` — อัตราจ่ายปกติและพิเศษ
- `Customer` — ข้อมูลลูกค้า
- `BetLimit` / `GlobalLimit` — วงเงินรายเลขและวงเงินรวม
- `ReservedNumbers` — เลขอั้นและอัตราจ่ายที่กำหนด
- `CustomerSummary` — สรุปยอดแทงและยอดถูกรางวัลต่อลูกค้า

## localStorage keys

กำหนดไว้ใน `src/hooks/useLotteryStorage.ts`:

| Key | ข้อมูล |
|---|---|
| `lottery_bets` | รายการแทงทั้งหมด |
| `lottery_result` | ผลรางวัล |
| `lottery_rates` | อัตราจ่ายปกติ |
| `lottery_special_rates` | อัตราจ่ายพิเศษ |
| `lottery_customers` | รายชื่อลูกค้า |
| `lottery_limits` | วงเงินแยกตามเลข |
| `lottery_global_limits` | วงเงินรวมตามประเภท |
| `lottery_reserved_numbers` | เลขอั้น |
| `lottery_reserved_numbers_timestamp` | เวลาของรอบเลขอั้น |
| `lottery_theme` | ธีม light/dark |

## กติกาสำคัญที่ต้องระวัง

1. `localStorage` ผูกกับ origin (protocol + domain + port) ข้อมูลไม่ใช่ฐานข้อมูลกลางและไม่ sync ระหว่างเครื่อง
2. ห้ามเปลี่ยนชื่อ key หรือ shape ของข้อมูลโดยไม่ทำ migration เพราะข้อมูลเดิมอาจอ่านไม่ได้
3. เลข 3 ตัวโต๊ดต้องจัดกลุ่มตาม “ชุดตัวเลข” โดยไม่สนลำดับ เช่น `456`, `465`, `546`, `564`, `645`, `654` เป็นกลุ่มเดียวกัน
4. การแก้กฎคำนวณต้องตรวจทั้งคำเตือนระหว่างกรอกและการตรวจตอนบันทึก
5. อย่าใส่ password, API key หรือข้อมูลลับใน source code หรือ `localStorage`

## จุดเริ่มต้นสำหรับนักพัฒนาใหม่

1. อ่านไฟล์นี้ก่อน
2. อ่าน `WORKLOG.md`
3. อ่าน `src/types/lottery.ts`
4. อ่าน `src/hooks/useLotteryStorage.ts`
5. ค้นการคำนวณเลขต่อใน `src/utils/lotteryUtils.ts`
6. ก่อนแก้ logic ให้เพิ่มหรือปรับ test ที่เกี่ยวข้องใน `tests/`

## นโยบายการอัปเดตเอกสาร

เอกสารนี้ต้องสะท้อนโค้ดจริงเสมอ เมื่อเพิ่ม/ลบ state, storage key, type, component สำคัญ หรือกฎธุรกิจ ให้แก้ blueprint พร้อมกับโค้ดใน commit เดียวกัน

