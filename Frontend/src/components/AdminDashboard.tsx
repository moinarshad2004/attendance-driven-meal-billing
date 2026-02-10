import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs.tsx';
import { TeacherManagement } from './admin/TeacherManagement';
import { AttendanceManagement } from './admin/AttendanceManagement';
import { MenuManagement } from './admin/MenuManagement';
import { BillingManagement } from './admin/BillingManagement';
import { AdminOverview } from './admin/AdminOverview';
import { Users, Calendar, UtensilsCrossed, FileText, LayoutDashboard } from 'lucide-react';
import type { User } from '../types/User.ts';

interface AdminDashboardProps {
  user: User;
}

export function AdminDashboard({ user }: AdminDashboardProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2>Admin Dashboard</h2>
        <p className="text-gray-600">Manage mess operations and billing</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="teachers" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Teachers</span>
          </TabsTrigger>
          <TabsTrigger value="attendance" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span className="hidden sm:inline">Attendance</span>
          </TabsTrigger>
          <TabsTrigger value="menu" className="flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4" />
            <span className="hidden sm:inline">Menu</span>
          </TabsTrigger>
          <TabsTrigger value="billing" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">Billing</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <AdminOverview />
        </TabsContent>

        <TabsContent value="teachers">
          <TeacherManagement />
        </TabsContent>

        <TabsContent value="attendance">
           <AttendanceManagement adminId={user.userId} /> 
        </TabsContent>

        <TabsContent value="menu">
            <MenuManagement /> 
        </TabsContent>

        <TabsContent value="billing">
           <BillingManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}
