import { ReactNode } from 'react';
import HostAdminSidebar from './HostAdminSidebar';
import TopBar from './TopBar';

const HostAdminLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen bg-background">
      <HostAdminSidebar />
      <div className="ml-[240px]">
        <TopBar />
        <main className="p-6 animate-fade-in">{children}</main>
      </div>
    </div>
  );
};

export default HostAdminLayout;
