import api from '../api';

interface CreateTeacherDto {
  UserName: string;
  password: string;
  FullName: string;
  Department: string;
  PhoneNumber: string;
}
interface EditTeacherDto {
  UserName: string;
  FullName: string;
  Department: string;
  phoneNumber: string
}
interface ChangePasswordDto {
  NewPassword: string;
}

export const fetchTeachers = async () => {
  const res = await api.get("/Teacher_Manage/get-teachers");
  return res.data;
};

export const createTeacher = async (data:CreateTeacherDto) => {
  const res = await api.post("/Teacher_Manage/add-teacher", data);
  return res.data;
};

export const changePass = async (id: number, data: ChangePasswordDto) => {
  const res = await api.put(`/Teacher_Manage/change-password/${id}`, data);
  return res.data;
};

export const editTeacher = async (id: number, data: EditTeacherDto) => {
  const res = await api.put(`/Teacher_Manage/edit-teacher/${id}`, data);
  return res.data;
};

export const removeUser = async (id: number) => {
  const res = await api.delete(`/Teacher_Manage/rm-user/${id}`);
  return res.data;
};