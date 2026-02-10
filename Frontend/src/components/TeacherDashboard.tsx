import { useState,useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import type { User } from '../types/User';
import { getMenu } from '../lib/menuApi';
import { getAttendance, getBills, disputeAttendance } from '../lib/teacherApi';
import { Calendar, CreditCard, FileText, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { PaymentGateway } from './PaymentGateway';
import { toast } from 'sonner';
import jsPDF from "jspdf";
import type { MenuDay } from '../types/MenuDay';
import type { Bill } from '../types/Bill';
import type { Attendance } from '../types/Attendance';

interface TeacherDashboardProps {
  user: User;
}

export function TeacherDashboard({ user }: TeacherDashboardProps) {
  const [showDispute, setShowDispute] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<number | null>(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [selectedBill, setSelectedBill] = useState<number | null>(null);
  const [amountToPay,setAmountToPay] = useState<number | null>(null);
  const currentMonth = new Date().toISOString().slice(0, 7);

  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [menu, setMenu] = useState<MenuDay[]>([]);

useEffect(() => {
  const loadData = async () => {
    const [attRes, billsRes, menuRes] = await Promise.all([
      getAttendance({month : currentMonth}),
      getBills(),
      getMenu()
    ]);

    setAttendance(attRes);
    setBills(billsRes);
    setMenu(menuRes);
  };
  loadData();
}, [currentMonth]);

  const presentDays = attendance.filter(a => a.present).length;

  // Get current bill
  const currentBill = bills.find(b => b.month === currentMonth);
  const unpaidBills = bills.filter(b => !b.isPaid);
  const totalDue = unpaidBills.reduce((sum, b) => sum + (b.totalAmount - b.paidAmount), 0);

  const handleDispute = (attendanceId: number) => {
    setSelectedAttendance(attendanceId);
    setShowDispute(true);
  };

  const submitDispute = async () => {
  if (!selectedAttendance || !disputeReason.trim()) {
    toast.error('Please provide a reason for dispute');
    return;
  }

  try {
    await disputeAttendance({
      attendanceId: selectedAttendance,
      reason: disputeReason
    });

    setAttendance((prev) =>
      prev.map((att) =>
        att.id === selectedAttendance
          ? { ...att, disputed: true, disputeReason }
          : att
      )
    );

    toast.success('Dispute submitted successfully. Admin will review it.');
    setShowDispute(false);
    setDisputeReason('');
    setSelectedAttendance(null);
  } catch (err) {
    toast.error('Failed to submit dispute');
    console.error(err);
  }
};


  const handlePayment = (billId: number) => {
    const bill = bills.find(b => b.billId === billId);

  const amountToPay = bill
    ? bill.totalAmount - bill.paidAmount
    : 0;
    setSelectedBill(billId);
    setShowPayment(true);
    setAmountToPay(amountToPay);
  };

  const generateAttendancePdf = () => {
  if (attendance.length === 0) return;

  const doc = new jsPDF();
  let y = 20;

  const monthYear = new Date(attendance[0].date).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  doc.setFontSize(16);
  doc.text("Attendance Report", 14, y);
  y += 10;

  doc.setFontSize(11);
  doc.text(`Month: ${monthYear}`, 14, y);
  y += 6;
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, y);
  y += 10;

  attendance
    .slice()
    .reverse()
    .forEach((record, index) => {
      const status = record.present ? "Present" : "Absent";

      doc.text(
        `${index + 1}. ${new Date(record.date).toLocaleDateString()} — ${status}`,
        14,
        y
      );
      y += 6;

      doc.text(`Marked by: ${record.markedBy}`, 18, y);
      y += 6;

      if (record.disputed && record.disputeReason) {
        doc.text(`Dispute: ${record.disputeReason}`, 18, y);
        y += 6;
      }

      y += 4;

      // New page if needed
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });

  doc.save(`attendance-${monthYear.replace(" ", "-")}.pdf`);
};

  return (
    <div className="space-y-6">
      <div>
        <h2>Welcome, {user.username}</h2>
        <p className="text-gray-600">Manage your mess attendance and billing</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">This Month's Meals</CardTitle>
            <Calendar className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{presentDays}</div>
            <p className="text-xs text-gray-600">Days present</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Current Bill</CardTitle>
            <FileText className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">Rs {currentBill?.totalAmount.toFixed(2) || '0.00'}</div>
            <p className="text-xs text-gray-600">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Due</CardTitle>
            <CreditCard className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">Rs {totalDue.toFixed(2)}</div>
            <p className="text-xs text-gray-600">Outstanding amount</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="attendance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="bills">Bills</TabsTrigger>
          <TabsTrigger value="menu">Menu</TabsTrigger>
        </TabsList>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Attendance History</CardTitle>

                  <Button onClick={generateAttendancePdf} className="bg-blue-600 hover:bg-blue-700 shrink-0">
                    <Calendar className="w-4 h-4 mr-2" />
                      Generate Report
                  </Button>
                </div>

              <CardDescription>
                Your food consumption records
              </CardDescription>
          </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {attendance.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No attendance records</p>
                ) : (
                  attendance.slice().reverse().map((record) => (
                    <div
                      key={record.id}
                      className={`p-4 border rounded-lg ${
                        record.disputed ? 'border-yellow-300 bg-yellow-50' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {record.present ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                          <div>
                            <p>{new Date(record.date).toLocaleDateString()}</p>
                            <p className="text-sm text-gray-600">
                              Marked by: {record.markedBy}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {record.disputed ? (
                            <Badge variant="outline" className="bg-yellow-100">
                              Disputed
                            </Badge>
                          ) : (
                            <Badge className={record.present ? 'bg-green-600' : 'bg-red-600'}>
                              {record.present ? 'Present' : 'Absent'}
                            </Badge>
                          )}
                          {!record.disputed && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDispute(record.id)}
                            >
                              <AlertCircle className="w-4 h-4 mr-1" />
                              Dispute
                            </Button>
                          )}
                        </div>
                      </div>
                      {record.disputed && record.disputeReason && (
                        <div className="mt-2 p-2 bg-yellow-100 rounded text-sm">
                          <strong>Dispute Reason:</strong> {record.disputeReason}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Bills Tab */}
        <TabsContent value="bills" className="space-y-4">
          {unpaidBills.length > 0 && (
            <Card className="border-orange-300 bg-orange-50">
              <CardHeader>
                <CardTitle className="text-orange-900">Pending Payment</CardTitle>
                <CardDescription className="text-orange-700">
                  You have {unpaidBills.length} unpaid bill(s)
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          {bills.length === 0 ? (
            <Card>
              <CardContent className="py-8">
                <p className="text-center text-gray-500">No bills generated yet</p>
              </CardContent>
            </Card>
          ) : (
            bills.slice().reverse().map((bill) => (
              <Card key={bill.billId} className={!bill.isPaid ? 'border-orange-300' : ''}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>
                        Bill for {new Date(bill.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                      </CardTitle>
                      <CardDescription>
                        Food consumed: {bill.foodDays} days
                      </CardDescription>
                    </div>
                    <Badge className={bill.isPaid ? 'bg-green-600' : 'bg-orange-600'}>
                      {bill.isPaid ? 'Paid' : 'Unpaid'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Food Charges ({bill.foodDays} days)</span>
                      <span>Rs {bill.foodAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Water Bill (Shared)</span>
                      <span>Rs {bill.waterAmount.toFixed(2)}</span>
                    </div>
                    {bill.previousDue > 0 && (
                      <div className="flex justify-between text-orange-600">
                        <span>Previous Due</span>
                        <span>Rs {bill.previousDue.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="border-t pt-2 flex justify-between">
                      <span>Total Amount</span>
                      <span>Rs {bill.totalAmount.toFixed(2)}</span>
                    </div>
                    {bill.paidAmount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Paid Amount</span>
                        <span>Rs {bill.paidAmount.toFixed(2)}</span>
                      </div>
                    )}
                    {!bill.isPaid && bill.totalAmount - bill.paidAmount > 0 && (
                      <div className="flex justify-between text-orange-600">
                        <span>Due Amount</span>
                        <span>Rs {(bill.totalAmount - bill.paidAmount).toFixed(2)}</span>
                      </div>
                    )}
                  </div>

                  {!bill.isPaid && (
                    <Button
                      onClick={() => handlePayment(bill.billId)}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                      Pay Now
                    </Button>
                  )}

                  {bill.isPaid && bill.paymentToken && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded">
                      <p className="text-sm text-green-800">
                        <strong>Payment Token:</strong> {bill.paymentToken}
                      </p>
                      {bill.paidDate && (
                        <p className="text-sm text-green-800">
                          <strong>Paid on:</strong> {new Date(bill.paidDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Menu Tab */}
        <TabsContent value="menu" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Menu</CardTitle>
              <CardDescription>Current week's meal plan</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {menu.map((day) => (
                  <div key={day.menuId} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3>{day.day}</h3>
                      <Badge variant="outline">Rs {day.rate}/day</Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {day.items.map((item, idx) => (
                        <Badge key={idx} variant="secondary">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dispute Dialog */}
      <Dialog open={showDispute} onOpenChange={setShowDispute}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dispute Attendance</DialogTitle>
            <DialogDescription>
              Please provide a reason for disputing this attendance record
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dispute-reason">Reason</Label>
              <Textarea
                id="dispute-reason"
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                placeholder="Explain why this attendance is incorrect..."
                rows={4}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={submitDispute} className="flex-1 bg-blue-600 hover:bg-blue-700">
                Submit Dispute
              </Button>
              <Button variant="outline" onClick={() => setShowDispute(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog  */}
       {selectedBill && (
        <PaymentGateway
          open={showPayment}
          onClose={() => {
            setShowPayment(false);
            setSelectedBill(null);
          }}
          billId={selectedBill}
          amount={amountToPay || 0}
          onPaymentSuccess={(billId, paidAmount, paymentToken) => {
    // Update bills state
    setBills((prev) =>
      prev.map((b) =>
        b.billId === billId
          ? { ...b, paidAmount: (b.paidAmount || 0) + paidAmount, paymentToken, isPaid: true }
          : b
      )
    );
  }}
        />
      )}
       
    </div>
   
  );
}
