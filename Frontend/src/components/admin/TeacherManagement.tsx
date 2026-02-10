import { useState,useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { fetchTeachers,createTeacher,editTeacher,removeUser,changePass } from '../../lib/adminApi';
import { UserPlus, Edit, Trash2,Key} from 'lucide-react';
import { toast } from 'sonner';
import type { Teacher } from '../../types/Teacher';

interface TeacherDataRes {
  teacherID: number;
  userID:number;
  username:string;
  fullName:string;
  department:string;
  contactNo:string;
}

export function TeacherManagement() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<number | null>(null);

useEffect(() => {
  const loadTeachers = async () => {
  try {
    const data: TeacherDataRes[] = await fetchTeachers();

    const mapped: Teacher[] = data.map((t: TeacherDataRes) => ({
      teacherId: t.teacherID,
      userId: t.userID,
      userName: t.username,
      FullName: t.fullName,      
      Department: t.department,
      phoneNumber: t.contactNo
    }));

    setTeachers(mapped);
  } catch {
    toast.error("Failed to load teachers");
  }
};
  loadTeachers();
}, []);


const [formData, setFormData] = useState({
  fullname: '',
  username: '',
  password: '',
  department: '',
  phone: '',
});

 const resetForm = () => {
    setFormData({
  fullname: '',
  username: '',
  password: '',
  department: '',
  phone: '',
    });
  };

  const generatePassword = (length = 6) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let password = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    password += chars[randomIndex];
  }
  return password;
};

  const handleAddTeacher = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!formData.username || !formData.fullname || !formData.department || !formData.phone) {
      toast("Please fill in all required fields");
      return;
    }

    if (formData.password.length < 6) {
      toast("Password must be at least 6 characters");
      return;
    }

  try {
    // 2. Create Teacher linked to that user
    const newTeacherData = await createTeacher({
      UserName: formData.username,
      password: formData.password,
      FullName: formData.fullname,
      Department: formData.department,
      PhoneNumber: formData.phone,
    });

    const newTeacher: Teacher = {
  teacherId: newTeacherData.teacherId,
  userId: newTeacherData.userId,        
  userName: formData.username,           
  FullName: formData.fullname,
  Department: formData.department,
  phoneNumber: formData.phone,
};  
    setTeachers(prev => [...prev, newTeacher]);
    toast.success("Teacher added successfully");
    resetForm();
    setShowAddDialog(false);
  } catch{
    toast.error("Failed to add teacher");
  }
};

  const handleEditTeacher = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!selectedTeacher) return;

  if (!formData.username || !formData.fullname || !formData.department || !formData.phone) {
      toast("Please fill in all required fields");
      return;
    }

  try {
    await editTeacher(selectedTeacher, {
      UserName: formData.username,
      FullName: formData.fullname,
      Department: formData.department,
      phoneNumber: formData.phone,
    });

    setTeachers(prev =>
      prev.map(t =>
        t.teacherId === selectedTeacher
          ? {
              ...t,
              userName: formData.username,
              FullName: formData.fullname,
              Department: formData.department,
              phoneNumber: formData.phone,
            }
          : t
      )
    );

    toast.success("Teacher updated successfully");
    setShowEditDialog(false);
    resetForm();
    setSelectedTeacher(null);
  } catch {
    toast.error("Failed to update teacher");
  }
};


  const handleDeleteTeacher = async (userId: number) => {
  if (!confirm("Are you sure you want to delete this teacher?")) return;

  try {
    await removeUser(userId);
    setTeachers(teachers.filter(t => t.userId !== userId));
    toast.success("Teacher deleted successfully");
  } catch {
    toast.error("Failed to delete teacher");
  }
};

const handleResetPassword = async (userId: number) => {
    const randomPassword = generatePassword();
    if (confirm(`Reset password to random password ( ${randomPassword} )?`)) { 
      await changePass(userId, {
        NewPassword: randomPassword
      });
      toast.success('Password reset successfully');
    }
  };

  const openEditDialog = (teacherId: number) => {
    const teacher = teachers.find(t => t.teacherId === teacherId);
    if (teacher) {
      setFormData({
        fullname: teacher.FullName,
        username: teacher.userName,
        password: '',
        department: teacher.Department,
        phone: teacher.phoneNumber,
      });
      setSelectedTeacher(teacherId);
      setShowEditDialog(true);
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3>Teacher Management</h3>
          <p className="text-sm text-gray-600">Manage teacher accounts</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} className="bg-blue-600 hover:bg-blue-700">
          <UserPlus className="w-4 h-4 mr-2" />
          Add Teacher
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registered Teachers</CardTitle>
          <CardDescription>Total: {teachers.length} teachers</CardDescription>
        </CardHeader>
        <CardContent>
          {teachers.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No teachers registered</p>
          ) : (
            <div className="space-y-2">
              {teachers.map((teacher) => (
                <div key={teacher.teacherId} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4>{teacher.FullName}</h4>
                      </div>
                      <p className="text-sm text-gray-600">Phone: {teacher.phoneNumber}</p>
                      <p className="text-sm text-gray-600">Username: {teacher.userName} | ID: {teacher.teacherId}</p>
                    </div>
                    <div className="flex items-center gap-2">
                       <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleResetPassword(teacher.userId)}
                      >
                        <Key className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(teacher.teacherId)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteTeacher(teacher.userId)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Teacher Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Teacher</DialogTitle>
            <DialogDescription>Create a new teacher account</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddTeacher} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="add-username">Username</Label>
              <Input
                id="add-username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="teacher4"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-name">Full Name</Label>
              <Input
                id="add-fullname"
                value={formData.fullname}
                onChange={(e) => setFormData({ ...formData, fullname: e.target.value })}
                placeholder="Dr. John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-department">Department</Label>
              <Input
                id="add-department"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="CS"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-phone">Phone</Label>
              <Input
                id="add-phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="0300-1234567"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-password">Password</Label>
              <Input
                id="add-password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="pass123"
              />
            </div>
           
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
              Add Teacher
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Teacher Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Teacher</DialogTitle>
            <DialogDescription>Update teacher information</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditTeacher} className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="edit-username">Username</Label>
              <Input
                id="edit-username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-name">Full Name</Label>
              <Input
                id="edit-name"
                value={formData.fullname}
                onChange={(e) => setFormData({ ...formData, fullname: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-dept">Department</Label>
              <Input
                id="edit-dept"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-phone">Phone</Label>
              <Input
                id="edit-phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
              Update Teacher
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
