import api from '../api';
import type { monthDto } from './billingApi';

interface DisputeAttendanceDto {
  attendanceId: number;
  reason: string;
}

interface ProcessPaymentDto {
  billID: number;
  Amount: number;
  cardNumber: string;
}

export const getAttendance = async (month:monthDto) => {
  const res = await api.post("/teacher/get-attendance",month);
  return res.data;
};

export const getBills = async () => {
  const res = await api.get("/teacher/get-bills");
  return res.data;
};

export const disputeAttendance = async (data:DisputeAttendanceDto) => {
  const res = await api.put("/teacher/dispute-attendance", data);
  return res.data;
};

export const processPayment = async (data:ProcessPaymentDto) => {
  const res = await api.post("/teacher/add-payment", data);
  return res.data;
};