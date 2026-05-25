import React, { useState, useEffect } from 'react';
import { ShieldAlert, Users, CheckCircle, XCircle, Trash2, ShieldCheck } from 'lucide-react';
import api from '../api/axios';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('volunteers');
  const [pendingVolunteers, setPendingVolunteers] = useState([]);

  useEffect(() => {
    fetchPendingVolunteers();
  }, []);

  const fetchPendingVolunteers = async () => {
    try {
      const res = await api.get('/volunteers/pending');
      setPendingVolunteers(res.data);
    } catch (error) {
      console.error('Failed to fetch pending volunteers', error);
    }
  };

  // UI action to simulate the backend approval
  const handleApprove = async (id) => {
    try {
      await api.patch(`/volunteers/${id}/approve`);
      setPendingVolunteers(pendingVolunteers.filter(vol => vol._id !== id));
      alert("Volunteer officially verified! Backend generated Certificate ID.");
    } catch (error) {
      console.error('Approval failed', error);
      alert('Failed to verify volunteer.');
    }
  };

  return (
    <div className="min-h-screen bg-ca-bg-dashboard flex font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-white font-bold text-lg flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-ca-action-blue" /> Super Admin
          </h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('volunteers')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition ${activeTab === 'volunteers' ? 'bg-ca-action-blue text-white' : 'hover:bg-slate-800'}`}
          >
            <Users className="h-5 w-5" /> Pending Volunteers
          </button>
          <button 
            onClick={() => setActiveTab('moderation')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition ${activeTab === 'moderation' ? 'bg-ca-action-blue text-white' : 'hover:bg-slate-800'}`}
          >
            <ShieldAlert className="h-5 w-5" /> Spam Moderation
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8">
        <h1 className="text-3xl font-bold text-ca-text-main mb-8">System Administration</h1>

        {activeTab === 'volunteers' && (
          <div className="bg-ca-bg-surface rounded-xl shadow-sm border border-ca-border overflow-hidden">
            <div className="p-6 border-b border-ca-border bg-ca-bg-dashboard flex justify-between items-center">
              <h2 className="text-lg font-bold text-ca-text-main">Verification Queue</h2>
              <span className="bg-orange-100 text-orange-700 font-bold px-3 py-1 rounded-full text-xs">
                {pendingVolunteers.length} Action Required
              </span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-ca-bg-surface text-ca-text-subtle text-sm border-b border-ca-border">
                    <th className="p-4 font-medium">Applicant Name</th>
                    <th className="p-4 font-medium">Email</th>
                    <th className="p-4 font-medium">Service Zone</th>
                    <th className="p-4 font-medium">Time Applied</th>
                    <th className="p-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingVolunteers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-ca-text-subtle">No pending volunteers.</td>
                    </tr>
                  ) : (
                    pendingVolunteers.map((vol) => (
                      <tr key={vol._id} className="border-b border-slate-100 hover:bg-ca-bg-dashboard transition">
                        <td className="p-4 font-semibold text-ca-text-main">{vol.name}</td>
                        <td className="p-4 text-ca-text-subtle">{vol.email}</td>
                        <td className="p-4 text-ca-text-subtle">Global Network</td>
                        <td className="p-4 text-ca-text-subtle text-sm">{new Date(vol.certification?.appliedDate || vol.createdAt).toLocaleDateString()}</td>
                        <td className="p-4 flex justify-end gap-2">
                          <button className="p-2 text-slate-400 hover:text-ca-status-urgent hover:bg-red-50 rounded transition" title="Reject">
                            <XCircle className="h-5 w-5" />
                          </button>
                          <button 
                            onClick={() => handleApprove(vol._id)}
                            className="flex items-center gap-1 bg-ca-status-success hover:bg-ca-status-success text-white px-3 py-1.5 rounded shadow-sm transition font-medium text-sm"
                          >
                            <CheckCircle className="h-4 w-4" /> Verify & Approve
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'moderation' && (
          <div className="bg-ca-bg-surface rounded-xl shadow-sm border border-ca-border p-12 text-center text-ca-text-subtle flex flex-col items-center">
            <Trash2 className="h-12 w-12 text-slate-300 mb-4" />
            <h2 className="text-xl font-bold text-ca-text-main">Spam Moderation Queue</h2>
            <p className="max-w-md mx-auto mt-2">This is where the Admin reviews raw public reports to delete fake coordinates before they appear on the Gov Body dispatch map.</p>
          </div>
        )}
      </main>
    </div>
  );
}
