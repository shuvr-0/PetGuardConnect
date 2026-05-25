import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const GovVolunteers = () => {
  const [pending, setPending] = useState([]);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const res = await api.get('/volunteers/pending');
      setPending(res.data);
    } catch (error) {
      console.error('Failed to fetch pending volunteers', error);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.patch(`/volunteers/${id}/approve`);
      alert('Volunteer Approved!');
      fetchPending();
    } catch (error) {
      console.error('Error approving', error);
      alert('Failed to approve');
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen bg-gray-50">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Pending Volunteer Approvals</h1>
      
      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {pending.length === 0 && (
              <tr><td colSpan="3" className="px-6 py-4 text-center text-gray-500">No pending approvals.</td></tr>
            )}
            {pending.map(vol => (
              <tr key={vol._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{vol.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{vol.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button 
                    onClick={() => handleApprove(vol._id)}
                    className="text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded shadow-sm transition font-semibold"
                  >
                    Approve
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GovVolunteers;
