import { useState,useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { getTeachers } from '../../lib/attendanceApi';
import { getBills, getBillConfig, saveBillConfig, generateMonthlyBills } from '../../lib/billingApi';
import {  Settings, Wallet, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import type {Bill} from '../../types/Bill';
import type {Teacher} from '../../types/TeacherSimple';

export function BillingManagement() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [config, setConfig] = useState({
  monthlyWaterBill: 0,
  waterBillPerPerson: 0,
});

  const [monthToGenerate, setMonthToGenerate] = useState(new Date().toISOString().slice(0, 7));
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [waterBill, setWaterBill] = useState<number>(0);

const formatMonthMMYYYY = (yyyyMM: string) => {
  const [year, month] = yyyyMM.split("-");
  return `${month}-${year}`; // "12-2025"
};

 useEffect(() => {
  const loadData = async () => {
    const teacherList = await getTeachers();
    setTeachers(teacherList);

    const billsList = await getBills({ month: monthToGenerate });
    setBills(billsList);

    const billConfig = await getBillConfig();
    setConfig(billConfig);
  };

  loadData();
}, [monthToGenerate]);



  const handleSaveConfig = async () => {
  if (teachers.length === 0) {
    toast.error("No teachers found");
    return;
  }

  const newConfig = {
    monthlyWaterBill: waterBill,
    waterBillPerPerson: waterBill / teachers.length,
  };

  await saveBillConfig(newConfig);
  setConfig(newConfig);

  toast.success("Billing configuration updated");
  setShowConfigDialog(false);
};

  const handleGenerateBills = async () => {
  const existingBills = bills.filter(b => b.month === monthToGenerate);
  if (existingBills.length > 0) {
    if (!confirm(`Bills for ${formatMonthMMYYYY(monthToGenerate)} already exist. Generate again?`)) {
      return;
    }
  }

  await generateMonthlyBills({ month: monthToGenerate });

  const updatedBills = await getBills({ month: monthToGenerate });
  setBills(updatedBills);

  toast.success(`Bills generated for ${formatMonthMMYYYY(monthToGenerate)}`);
};



  const totalRevenue = bills
  .reduce((sum, b) => sum + (b.paidAmount ?? 0), 0);

const pendingAmount = bills
  .filter(b => !b.isPaid)
  .reduce((sum, b) => sum + ((b.totalAmount ?? 0) - (b.paidAmount ?? 0)), 0);


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3>Billing Management</h3>
          <p className="text-sm text-gray-600">Generate and manage monthly bills</p>
        </div>
        <Button onClick={() => setShowConfigDialog(true)} variant="outline">
          <Settings className="w-4 h-4 mr-2" />
          Configure
        </Button>
      </div>

      {/* Billing Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Revenue</CardTitle>
            <Wallet className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">Rs {totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-gray-600">All collections</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Pending Amount</CardTitle>
            <XCircle className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">Rs {pendingAmount.toFixed(2)}</div>
            <p className="text-xs text-gray-600">Outstanding dues</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Water Bill</CardTitle>
            <Settings className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">Rs {config.monthlyWaterBill.toFixed(0)}</div>
            <p className="text-xs text-gray-600">Per month (shared)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Per Teacher</CardTitle>
            <Wallet className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">Rs {config.waterBillPerPerson.toFixed(2)}</div>
            <p className="text-xs text-gray-600">Water share</p>
          </CardContent>
        </Card>
      </div>

      {/* Generate Bills */}
      <Card>
        <CardHeader>
          <CardTitle>Generate Monthly Bills</CardTitle>
          <CardDescription>Create bills for a specific month</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
         <Label htmlFor="month">Select Month</Label>
              <Input
                id="month"
                type="month"
                value={monthToGenerate}
                onChange={(e) => setMonthToGenerate(e.target.value)}
                max={new Date().toISOString().slice(0, 7)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleGenerateBills} className="bg-blue-600 hover:bg-blue-700">
                <Calendar className="w-4 h-4 mr-2" />
                Generate Bills
              </Button>
            </div>
          </div>
          <div className="p-3 bg-blue-50 border border-blue-200 rounded text-sm">
            <p><strong>Note:</strong> Bills will be calculated based on:</p>
            <ul className="list-disc list-inside mt-1 text-xs text-gray-700">
              <li>Food charges = Days present × Daily menu rate</li>
              <li>Water bill = Total water bill ÷ Total teachers (shared equally)</li>
              <li>Previous unpaid dues will be added automatically</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* All Bills */}
      <Card>
        <CardHeader>
          <CardTitle>All Bills</CardTitle>
          <CardDescription>Complete billing history</CardDescription>
        </CardHeader>
        <CardContent>
          {bills.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No bills generated yet</p>
          ) : (
            <div className="space-y-3">
              {bills.slice().reverse().map((bill) => {
                const teacher = teachers.find(t => t.id === bill.teacherID);              
                
                return (
                  <div
                    key={bill.billId}
                    className={`p-4 border rounded-lg ${
                      !bill.isPaid ? 'border-orange-300 bg-orange-50' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4>{teacher?.name || bill.teacherID} • Dept: {teacher?.department}</h4>
                          <Badge className={bill.isPaid ? 'bg-green-600' : 'bg-orange-600'}>
                            {bill.isPaid ? 'Paid' : 'Unpaid'}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          {new Date(bill.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl">Rs {bill.totalAmount.toFixed(2)}</p>
                        {bill.paidAmount > 0 && !bill.isPaid && (
                          <p className="text-sm text-green-600">
                            Rs {bill.paidAmount.toFixed(2)} paid
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div className="p-2 bg-white rounded">
                        <p className="text-xs text-gray-600">Food Days</p>
                        <p>{bill.foodDays}</p>
                      </div>
                      <div className="p-2 bg-white rounded">
                        <p className="text-xs text-gray-600">Food Charges</p>
                        <p>Rs {bill.foodAmount.toFixed(2)}</p>
                      </div>
                      <div className="p-2 bg-white rounded">
                        <p className="text-xs text-gray-600">Water Bill</p>
                        <p>Rs {bill.waterAmount.toFixed(2)}</p>
                      </div>
                      {bill.previousDue > 0 && (
                        <div className="p-2 bg-white rounded">
                          <p className="text-xs text-gray-600">Previous Due</p>
                          <p className="text-orange-600">Rs {bill.previousDue.toFixed(2)}</p>
                        </div>
                      )}
                    </div>

                    {bill.isPaid && bill.paymentToken && (
                      <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-green-800">
                            <CheckCircle className="w-4 h-4 inline mr-1" />
                            Payment Token: {bill.paymentToken}
                          </span>
                          {bill.paidDate && (
                            <span className="text-xs text-green-700">
                              {new Date(bill.paidDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bill Configuration Dialog */}
      <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Billing Configuration</DialogTitle>
            <DialogDescription>
              Configure billing parameters
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="water-bill">Monthly Water Bill (Rs )</Label>
              <Input
                id="water-bill"
                type="number"
                value={waterBill}
                onChange={(e) => setWaterBill(Number(e.target.value))}
                min="0"
              />
              <p className="text-xs text-gray-600">
                This amount will be divided equally among all {teachers.length} teachers
              </p>
              <p className="text-xs text-gray-600">
                Per teacher: Rs {(waterBill / teachers.length).toFixed(2)}
              </p>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded text-sm">
              <p><strong>Current Configuration:</strong></p>
              <ul className="mt-1 space-y-1 text-xs">
                <li>Total Teachers: {teachers.length}</li>
                <li>Total Water Bill: Rs {config.monthlyWaterBill}</li>
                <li>Per Teacher Share: Rs {config.waterBillPerPerson.toFixed(2)}</li>
              </ul>
            </div>

            <Button onClick={handleSaveConfig} className="w-full bg-blue-600 hover:bg-blue-700">
              Save Configuration
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
