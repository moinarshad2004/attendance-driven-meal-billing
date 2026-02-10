import api from '../api';

export interface monthDto {
  month: string;
}

interface BillConfig {
  monthlyWaterBill: number;
  waterBillPerPerson: number;
}

export const getBills = async (month:monthDto) => {
  const res = await api.post("/bills/get-bills",month);
  return res.data;
};

export const getBillConfig = async () => {
  const res = await api.get("/bills/get-config");
  return res.data;
};

export const saveBillConfig = async (data:BillConfig) => {
  const res = await api.put("/bills/save-config", data);
  return res.data;
};

export const generateMonthlyBills = async (month:monthDto) => {
  const res = await api.put("/bills/save-bills", month);
  return res.data;
};