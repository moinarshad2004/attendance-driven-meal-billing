import { useState, useEffect,useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { getTeachers, getAttendance, markAttendance, saveAttendance } from '../../lib/attendanceApi';
import { Calendar, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { Teacher } from '../../types/TeacherSimple';
import type { Attendance } from '../../types/Attendance';
import type { AttendanceDto } from '../../lib/attendanceApi';

interface AttendanceManagementProps {
  adminId: number;
}

export function AttendanceManagement({ adminId }: AttendanceManagementProps) {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [presentTeachers, setPresentTeachers] = useState<Set<number>>(new Set());

  // Load teachers and attendance on mount
  useEffect(() => {
    const loadData = async () => {
      const teacherList = await getTeachers();
      setTeachers(teacherList);

      const attendanceList : Attendance[] = await getAttendance(selectedDate);
      setAttendance(attendanceList);

      setPresentTeachers(new Set(attendanceList.filter(a => a.present).map(a => a.teacherId)));
    };

    loadData();
  }, [selectedDate]);

  const teacherMap = useMemo(
  () => new Map(teachers.map(t => [t.id, t])),
  [teachers]
);

  // Load attendance when date changes
  const loadAttendanceForDate = async (date: string) => {
    setSelectedDate(date);
    const list: Attendance[] = await getAttendance(date);
    setAttendance(list);
    setPresentTeachers(new Set(list.filter(a => a.present).map(a => a.teacherId)));
  };

  const handleToggleTeacher = (teacherId: number) => {
    const newPresent = new Set(presentTeachers);
    if (newPresent.has(teacherId)) {
      newPresent.delete(teacherId);
    } else {
      newPresent.add(teacherId);
    }
    setPresentTeachers(newPresent);
  };

  const handleMarkAttendance = async () => {
  const payload:AttendanceDto[] = teachers.map(teacher => ({
    teacherId: teacher.id,
    date: selectedDate,
    present: presentTeachers.has(teacher.id),
    markedBy: adminId,
  }));

  await markAttendance(payload); // single request
  toast.success('Attendance marked successfully');

setAttendance(prev =>
      prev.map(a =>
        a.date === selectedDate && teachers.some(t => t.id === a.teacherId)
          ? {
              ...a,
              present: presentTeachers.has(a.teacherId),
              markedBy: adminId,
              markedAt: new Date().toISOString(),
            }
          : a
      )
    );
};


  const handleResolveDispute = async (attendanceId: number, markAsPresent: boolean) => {
  const record = attendance.find(a => a.id === attendanceId);
  if (!record) return;

  const updatedRecord = {
    attendenceId: attendanceId,
    date: record.date,
    present: markAsPresent,
    markedBy: adminId,
  };

  await saveAttendance(updatedRecord); 
  toast.success('Dispute resolved');

  setAttendance(prev =>
  prev.map(a =>
    a.id === attendanceId
      ? {
              ...a,
              present: markAsPresent,
              markedBy: adminId,
              markedAt: new Date().toISOString(),
              disputed: false,
              disputeReason: "",
            }
      : a
  )
);
};


  const dateAttendance = attendance.filter(a => a.date === selectedDate);
  const disputedRecords = attendance.filter(a => a.disputed);

  return (
    <div className="space-y-6">
      <div>
        <h3>Attendance Management</h3>
        <p className="text-sm text-gray-600">Mark daily food consumption attendance</p>
      </div>

      {/* Disputed Attendance */}
      {disputedRecords.length > 0 && (
        <Card className="border-yellow-300 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-900">
              <AlertCircle className="w-5 h-5" />
              Disputed Attendance ({disputedRecords.length})
            </CardTitle>
            <CardDescription className="text-yellow-700">
              These records need your review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {disputedRecords.map((record) => {
                const teacher = teacherMap.get(record.teacherId);
                return (
                  <div key={record.id} className="p-4 bg-white border border-yellow-300 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm">{teacher?.name || record.teacherId}</p>
                        <p className="text-xs text-gray-600">
                          Date: {new Date(record.date).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-600">
                          Marked as: {record.present ? 'Present' : 'Absent'}
                        </p>
                      </div>
                      <Badge className={record.present ? 'bg-green-600' : 'bg-red-600'}>
                        {record.present ? 'Present' : 'Absent'}
                      </Badge>
                    </div>
                    {record.disputeReason && (
                      <div className="mb-3 p-2 bg-yellow-100 rounded text-sm">
                        <strong>Reason:</strong> {record.disputeReason}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleResolveDispute(record.id, true)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Mark as Present
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleResolveDispute(record.id, false)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Mark as Absent
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mark Attendance */}
      <Card>
        <CardHeader>
          <CardTitle>Mark Attendance</CardTitle>
          <CardDescription>Select date and mark teachers present</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="attendance-date">Select Date</Label>
            <div className="flex gap-2">
              <Input
                id="attendance-date"
                type="date"
                value={selectedDate}
                onChange={(e) => loadAttendanceForDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          <div className="space-y-3">
            {teachers.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No teachers registered</p>
            ) : (
              teachers.map((teacher) => {
                const isPresent = presentTeachers.has(teacher.id);
                const existingRecord = dateAttendance.find(a => a.teacherId === teacher.id);
                
                return (
                  <div
                    key={teacher.id}
                    className={`p-4 border rounded-lg ${
                      isPresent ? 'bg-green-50 border-green-200' : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        id={teacher.id.toString()}
                        checked={isPresent}
                        onCheckedChange={() => handleToggleTeacher(teacher.id)}
                      />
                      <label htmlFor={teacher.id.toString()} className="flex-1 cursor-pointer">
                        <p>{teacher.name}</p>
                        <p className="text-sm text-gray-600">ID: {teacher.id} • Dept: {teacher.department}</p>
                      </label>
                      {existingRecord && (
                        <Badge variant="outline" className="text-xs">
                          Already Marked
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <p className="text-sm text-gray-600">
              {presentTeachers.size} teacher(s) marked present
            </p>
            <Button onClick={handleMarkAttendance} className="bg-blue-600 hover:bg-blue-700">
              <Calendar className="w-4 h-4 mr-2" />
              Save Attendance
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Summary - {new Date(selectedDate).toLocaleDateString()}</CardTitle>
        </CardHeader>
        <CardContent>
          {dateAttendance.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No attendance marked for this date</p>
          ) : (
            <div className="space-y-2">
              {dateAttendance.map((record) => {
                const teacher = teacherMap.get(record.teacherId);
                return (
                  <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {record.present ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <div>
                        <p className="text-sm">{teacher?.name || record.teacherId}</p>
                        <p className="text-xs text-gray-600">
                          Marked by (Admin ID): {record.markedBy} at {new Date(record.markedAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <Badge className={record.present ? 'bg-green-600' : 'bg-red-600'}>
                      {record.present ? 'Present' : 'Absent'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
