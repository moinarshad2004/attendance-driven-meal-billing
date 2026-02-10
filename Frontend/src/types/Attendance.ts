export interface Attendance {
  id: number;
  teacherId: number;
  present: boolean;
  date: string;
  markedAt: string;
  markedBy: number;
  disputed: boolean;
  disputeReason: string;
}