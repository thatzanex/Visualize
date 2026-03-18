import React from 'react';
import { Home, FileText, Layout, History, HelpCircle } from 'lucide-react';
import '../styles/Sidebar.css';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img src="/logo.png" alt="Visualize Logo" className="w-6 h-6 object-contain" />
        <span>Visualize</span>
      </div>
      
      <nav className="sidebar-nav">
        <div className="nav-item active"><Home size={20} /> Dashboard</div>
        <div className="nav-item"><FileText size={20} /> Documents</div>
        <div className="nav-item"><Layout size={20} /> Presentations</div>
        <div className="nav-item"><History size={20} /> Recents</div>
      </nav>

      <div className="sidebar-footer">
        <div className="nav-item"><HelpCircle size={20} /> Support</div>
      </div>
    </aside>
  );
};

export default Sidebar;
