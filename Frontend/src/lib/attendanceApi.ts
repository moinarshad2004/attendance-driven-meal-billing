import api from '../api';

export interface AttendanceDto {
  teacherId: number;
  date: string; 
  present: boolean;
  markedBy: number;
}

interface AttendanceSaveDto {
  attendenceId: number;
  date: string; 
  present: boolean;
  markedBy: number;
}

export const getTeachers = async () => {
  const res = await api.get("/attendance/get-teachers");
  return res.data;
};

export const getAttendance = async (date : string) => {
  const res = await api.post("/attendance/get-attendance",{date});
  return res.data;
};

export const markAttendance = async (data: AttendanceDto[]) => {
  const res = await api.put("/attendance/mark-attendance", data);
  return res.data;
};

export const saveAttendance = async (data:AttendanceSaveDto) => {
  const res = await api.put("/attendance/save-attendance", data);
  return res.data;
};