import api from '../api';

export const getTeacherCount = async () => {
  const res = await api.get("/Teacher_Manage/count");
  return res.data; 
};


export const getAttendanceStats = async (params: { date?: string, month?: string }) => {
  const res = await api.post("/attendance/stats", params);
  return res.data; 
};

export const getBillStats = async (month: string) => {
  const res = await api.post("/bills/stats", { month });
  return res.data; 
};

// Fetch recent payments (limit optional)
export const getRecentPayments = async (limit: number = 5) => {
  const res = await api.get(`/bills/recent?limit=${limit}`);
  return res.data; 
};
