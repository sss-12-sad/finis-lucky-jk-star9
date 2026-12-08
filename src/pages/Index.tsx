
import React, { useMemo, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdvancedBetEntryForm from '@/components/AdvancedBetEntryForm';
import ResultEntryForm from '@/components/ResultEntryForm';
import CustomerSummary from '@/components/CustomerSummary';
import SettingsPanel from '@/components/SettingsPanel';
import BetSummaryCompact from '@/components/BetSummaryCompact';
import { useLotteryStorage } from '@/hooks/useLotteryStorage';
import { checkWinningBets, calculateCustomerSummary } from '@/utils/lotteryUtils';
import { downloadTextSummary } from '@/utils/summaryDownload';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

const Index = React.memo(() => {
  const [activeTab, setActiveTab] = useState('entry');
  const [summaryFocus, setSummaryFocus] = useState<{ view: 'total' | 'details'; betId?: string; betType?: import('@/types/lottery').LotteryBet['betType']; numbers?: string } | null>(null);
  const {
    bets,
    result,
    rates,
    specialRates,
    customers,
    limits,
    globalLimits,
    reservedNumbers,
    reservedNumbersTimestamp,
    theme,
    addBet,
    addBets,
    addCustomer,
    updateBet,
    deleteBet,
    deleteCustomer,
    deleteSpecificLimit,
    updateSpecificLimit,
    addReservedNumber,
    deleteReservedNumber,
    updateReservedNumber,
    saveResult,
    saveRates,
    saveSpecialRates,
    saveTheme,
    saveLimits,
    saveGlobalLimits,
    saveReservedNumbers,
    clearCurrentRound
  } = useLotteryStorage();

  // Memoize expensive calculations
  const winningBets = useMemo(() => {
    return result ? checkWinningBets(bets, result, rates, specialRates, reservedNumbers, reservedNumbersTimestamp) : [];
  }, [bets, result, rates, specialRates, reservedNumbers, reservedNumbersTimestamp]);

  const customerSummaries = useMemo(() => {
    return calculateCustomerSummary(bets, winningBets);
  }, [bets, winningBets]);

  const customerNames = useMemo(() => {
    return customers.map(c => c.name);
  }, [customers]);

  // Memoize the limits object to prevent unnecessary re-renders
  const formattedLimits = useMemo(() => {
    return {
      ...Object.fromEntries(Object.entries(limits['3ตัวเต็ง']).map(([k, v]) => [`3ตัวเต็ง-${k}`, v])),
      ...Object.fromEntries(Object.entries(limits['3ตัวโต๊ด']).map(([k, v]) => [`3ตัวโต๊ด-${k}`, v])),
      ...Object.fromEntries(Object.entries(limits['2ตัวบน']).map(([k, v]) => [`2ตัวบน-${k}`, v])),
      ...Object.fromEntries(Object.entries(limits['2ตัวล่าง']).map(([k, v]) => [`2ตัวล่าง-${k}`, v]))
    };
  }, [limits]);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="font-bold mb-6 text-center my-0 text-xs">แจงกี้สตาววซิสเต้ม0.23</h1>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="entry">คีย์ & สรุป✍️📊</TabsTrigger>
            <TabsTrigger value="summary">สรุปลูกค้า🧾</TabsTrigger>
            <TabsTrigger value="result">รางวัล🎰</TabsTrigger>
            <TabsTrigger value="settings">ตั้งค่าระบบ📝</TabsTrigger>
          </TabsList>

          <TabsContent value="entry" className="mt-6">
            <div className="flex justify-end mb-4">
              <Button
                onClick={() => downloadTextSummary(customerSummaries)}
                variant="outline"
                size="sm"
                className="gap-2"
                disabled={bets.length === 0}
              >
                <Download size={16} />
                ดาวน์โหลดสรุป
              </Button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left column - Bet Entry Form */}
              <div className="flex justify-center">
                <AdvancedBetEntryForm 
                  customers={customerNames} 
                  rates={rates as unknown as Record<string, number>}
                  specialRates={specialRates as unknown as Record<string, number>}
                  limits={formattedLimits} 
                  globalLimits={globalLimits as unknown as Record<string, number>} 
                  reservedNumbers={reservedNumbers}
                  reservedNumbersTimestamp={reservedNumbersTimestamp}
                  currentBets={bets} 
                  onAddBet={addBet}
                  onAddBets={addBets}
                />
              </div>
              
              {/* Right column - Bet Summary Compact */}
              <div className="w-full">
                <BetSummaryCompact
                  bets={bets}
                  limits={formattedLimits}
                  globalLimits={globalLimits as unknown as Record<string, number>}
                  onNavigate={target => {
                    setSummaryFocus(target);
                    setActiveTab('summary');
                  }}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="result" className="mt-6">
            <div className="flex justify-center">
              <ResultEntryForm currentResult={result} onSaveResult={saveResult} />
            </div>
          </TabsContent>

          <TabsContent value="summary" className="mt-6">
            <CustomerSummary 
              summaries={customerSummaries} 
              reservedNumbers={reservedNumbers} 
              limits={formattedLimits}
              globalLimits={globalLimits as unknown as Record<string, number>}
              onUpdateBet={updateBet} 
              onDeleteBet={deleteBet} 
              focusTarget={summaryFocus}
            />
          </TabsContent>

          <TabsContent value="settings" className="mt-6">
            <SettingsPanel 
              rates={rates} 
              specialRates={specialRates}
              customers={customers} 
              limits={limits} 
              globalLimits={globalLimits} 
              reservedNumbers={reservedNumbers} 
              theme={theme}
              onSaveRates={saveRates} 
              onSaveSpecialRates={saveSpecialRates}
              onSaveCustomers={customers => customers.forEach(addCustomer)} 
              onDeleteCustomer={deleteCustomer} 
              onSaveLimits={saveLimits} 
              onDeleteSpecificLimit={deleteSpecificLimit} 
              onUpdateSpecificLimit={updateSpecificLimit} 
              onSaveGlobalLimits={saveGlobalLimits} 
              onAddReservedNumber={addReservedNumber} 
              onDeleteReservedNumber={deleteReservedNumber} 
              onUpdateReservedNumber={updateReservedNumber} 
              onSaveTheme={saveTheme}
              onClearRound={clearCurrentRound} 
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
});

export default Index;
