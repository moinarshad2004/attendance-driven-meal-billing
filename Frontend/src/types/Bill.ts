export interface Bill {
  billId: number;
  teacherID: number;
  month: string;
  foodDays: number;
  foodAmount: number;
  waterAmount: number;
  previousDue: number;
  isPaid: boolean;
  paidDate: string;
  paidAmount: number;
  totalAmount: number;
  paymentToken: string;
}