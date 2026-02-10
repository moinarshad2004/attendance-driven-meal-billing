import { useState, useEffect } from 'react';
import { Card, CardContent,CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Users, Calendar, Wallet, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { getTeacherCount, getAttendanceStats, getBillStats, getRecentPayments } from '../../lib/adminOverviewApi';
import type { Attendance } from '../../types/Attendance';
import type { Payment } from '../../types/Payment';

export function AdminOverview() {
  const [teacherCount, setTeacherCount] = useState(0);
  const [attendanceStats, setAttendanceStats] = useState<{
  presentToday: number;
  totalPresentInMonth: number;
  totalAbsentInMonth: number;
  disputedRecords: Attendance[];
}>({
  presentToday: 0,
  totalPresentInMonth: 0,
  totalAbsentInMonth: 0,
  disputedRecords: []
});

  const [billStats, setBillStats] = useState({
    totalRevenue: 0,
    pendingAmount: 0,
    currentMonthAmount: 0
  });
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);

  const currentMonth = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    const loadData = async () => {
      const [teacherRes, attendanceRes, billRes, paymentsRes ] = await Promise.all([
        getTeacherCount(),
        getAttendanceStats({ month: currentMonth }),
        getBillStats(currentMonth),
        getRecentPayments(5)
      ]);


      setTeacherCount(teacherRes.count);
      setAttendanceStats(attendanceRes);
      setBillStats(billRes);
      setRecentPayments(paymentsRes);
    };

    loadData();
  }, [currentMonth]);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm">Total Teachers</CardTitle>
            <Users className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{teacherCount}</div>
            <p className="text-xs text-gray-600">Registered teachers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm">Today's Attendance</CardTitle>
            <Calendar className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{attendanceStats.presentToday}</div>
            <p className="text-xs text-gray-600">Teachers present</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm">Total Revenue</CardTitle>
            <Wallet className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">Rs {billStats.totalRevenue.toFixed(0)}</div>
            <p className="text-xs text-gray-600">All-time collections</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm">Pending Amount</CardTitle>
            <AlertCircle className="w-4 h-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">Rs {billStats.pendingAmount.toFixed(0)}</div>
            <p className="text-xs text-gray-600">Outstanding dues</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Payments */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Payments</CardTitle>
        </CardHeader>
        <CardContent>
          {recentPayments.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No payments yet</p>
          ) : (
            <div className="space-y-2">
              {recentPayments.map(payment => (
                <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="text-sm">{payment.teacherName}</p>
                    <p className="text-xs text-gray-600">{new Date(payment.paidAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">Rs {payment.amount.toFixed(2)}</p>
                    <Badge className="bg-green-600 text-xs">{payment.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Disputed Attendance */}
{attendanceStats.disputedRecords.length > 0 ? (
        <Card className="border-yellow-300 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-900">
              <AlertCircle className="w-5 h-5" />
              Disputed Attendance ({attendanceStats.disputedRecords.length})
            </CardTitle>
            <CardDescription className="text-yellow-700">
              These records need your review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {attendanceStats.disputedRecords.map(record => (
                <div key={record.id} className="p-4 bg-white border border-yellow-300 rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm">Teacher ID: {record.teacherId}</p>
                      <p className="text-xs text-gray-600">
                        Date: {new Date(record.date).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-600">
                        Marked as: {record.present ? 'Present' : 'Absent'}
                      </p>
                    </div>
                  </div>
                  {record.disputeReason && (
                    <div className="mb-3 p-2 bg-yellow-100 rounded text-sm">
                      <strong>Reason:</strong> {record.disputeReason}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Disputed Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-gray-500 py-4">No disputes</p>
          </CardContent>
        </Card>
      )}

      {/* Monthly Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Current Month Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-green-50 rounded-lg text-center">
              <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl">{attendanceStats.totalPresentInMonth}</p>
              <p className="text-sm text-gray-600">Total Present</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg text-center">
              <XCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
              <p className="text-2xl">{attendanceStats.totalAbsentInMonth}</p>
              <p className="text-sm text-gray-600">Total Absent</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg text-center">
              <Wallet className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl">Rs {billStats.currentMonthAmount.toFixed(0)}</p>
              <p className="text-sm text-gray-600">Month's Bills</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
