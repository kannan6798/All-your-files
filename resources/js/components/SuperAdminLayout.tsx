import { ReactNode } from 'react';
import SuperAdminSidebar from './SuperAdminSidebar';
import TopBar from './TopBar';

const SuperAdminLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen bg-background">
      <SuperAdminSidebar />
      <div className="ml-[240px]">
        <TopBar />
        <main className="p-6 animate-fade-in">{children}</main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;
