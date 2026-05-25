import React, { useState, useEffect } from 'react';
import { Power, MapPin, Camera, CheckCircle, ShieldCheck, AlertCircle, ShieldAlert } from 'lucide-react';
import api from '../api/axios';
import useAuthStore from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';

export default function VolunteerDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  
  // Real state
  const [isOnline, setIsOnline] = useState(false);
  const [assignedReports, setAssignedReports] = useState([]);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [stats, setStats] = useState({ totalRescues: 0 });
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  
  // Form state
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchAssigned();
    fetchStats();
    // Assuming user might be online initially but we don't have that directly in localstorage reliably,
    // so we will just start them offline or fetch their status.
  }, []);

  const fetchAssigned = async () => {
    try {
      const res = await api.get('/reports/assigned');
      setAssignedReports(res.data);
    } catch (error) {
      console.error('Failed to fetch reports', error);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/reports/volunteer-stats');
      setStats(res.data);
    } catch (error) {
      console.error('Failed to fetch stats', error);
    }
  };

  const handleToggleStatus = async () => {
    if (isUpdatingStatus) return;
    setIsUpdatingStatus(true);
    
    if (!isOnline) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            await api.patch('/volunteers/status', {
              isAvailable: true,
              lat: pos.coords.latitude,
              lng: pos.coords.longitude
            });
            setIsOnline(true);
            // Optionally, we could request FCM permission here again, but VolunteerToggle handles it. 
            // In a real app we'd unify this.
          } catch (error) {
            console.error('Failed to update status', error);
            alert('Could not update status');
          } finally {
            setIsUpdatingStatus(false);
          }
        },
        () => {
          alert('Geolocation is required to go active.');
          setIsUpdatingStatus(false);
        }
      );
    } else {
      try {
        await api.patch('/volunteers/status', { isAvailable: false });
        setIsOnline(false);
      } catch (error) {
        console.error('Failed to update status', error);
      } finally {
        setIsUpdatingStatus(false);
      }
    }
  };

  const activeDispatch = assignedReports.length > 0 ? assignedReports[0] : null;

  const handleResolve = async () => {
    if (!activeDispatch) return;
    if (!photo) {
      alert("Please upload a safe photo.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('notes', notes);
      formData.append('photo', photo);

      await api.patch(`/reports/${activeDispatch._id}/resolve`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert('Rescue successfully uploaded to Cloudinary & MongoDB!');
      setShowResolveModal(false);
      setPhoto(null);
      setNotes('');
      fetchAssigned();
      fetchStats();
      setIsOnline(false); // Automatically take them offline so they can rest or decide to go back online
    } catch (error) {
      console.error('Error resolving', error);
      alert('Failed to resolve report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user?.role === 'Volunteer' && user?.certification?.isApproved !== true) {
    return (
      <div className="min-h-screen bg-ca-bg-dashboard flex items-center justify-center p-4">
        <div className="bg-ca-bg-surface p-8 rounded-2xl shadow-xl text-center max-w-md border border-ca-border">
          <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="h-8 w-8 text-ca-status-pending" />
          </div>
          <h2 className="text-2xl font-bold text-ca-text-main mb-2">Account Pending Verification</h2>
          <p className="text-ca-text-subtle mb-6">
            Your application is currently under review by the Gov Body. You cannot receive dispatches or go online until your identity is verified.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-slate-100 hover:bg-slate-200 text-ca-text-main font-bold py-3 rounded-xl transition"
          >
            Refresh Status
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ca-bg-dashboard p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header & Status Toggle */}
        <div className="bg-ca-bg-surface rounded-2xl shadow-sm border border-ca-border p-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ca-text-main">Welcome back, {user?.name?.split(' ')[0]}!</h1>
            <p className="text-ca-text-subtle flex items-center gap-1 mt-1">
              <MapPin className="h-4 w-4" /> Global Response Network
            </p>
          </div>
          
          <button 
            onClick={handleToggleStatus}
            disabled={isUpdatingStatus}
            className={`flex items-center gap-2 px-8 py-4 rounded-full font-bold text-lg transition-all shadow-md ${
              isOnline 
                ? 'bg-ca-status-urgent hover:bg-ca-status-urgent text-white' 
                : 'bg-ca-status-success hover:bg-ca-status-success text-white animate-pulse'
            } ${isUpdatingStatus ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Power className="h-6 w-6" />
            {isUpdatingStatus ? 'Updating...' : isOnline ? 'Go Offline' : 'Go Online for Dispatch'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main Action Area: Active Dispatch */}
          <div className="md:col-span-2 space-y-6">
            {!isOnline && !activeDispatch ? (
              <div className="bg-slate-100 border-2 border-dashed border-slate-300 rounded-2xl h-64 flex flex-col items-center justify-center text-ca-text-subtle p-6 text-center">
                <ShieldCheck className="h-12 w-12 mb-3 text-slate-400" />
                <p className="text-lg font-medium">You are currently offline.</p>
                <p className="text-sm">Toggle your status above to receive real-time emergency dispatches.</p>
              </div>
            ) : activeDispatch ? (
              <div className="bg-ca-bg-surface rounded-2xl shadow-lg border-2 border-red-100 overflow-hidden relative">
                <div className="bg-ca-status-urgent text-white px-4 py-2 font-bold text-sm flex justify-between items-center animate-pulse">
                  <span className="flex items-center gap-1"><AlertCircle className="h-4 w-4"/> ACTIVE DISPATCH</span>
                  <span>Emergency Alert</span>
                </div>
                
                <div className="p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    <img 
                      src={activeDispatch.photos?.[0] || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80'} 
                      alt="Pet" 
                      className="w-full md:w-40 h-40 object-cover rounded-xl bg-slate-200" 
                    />
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-ca-text-main mb-1">{activeDispatch.animalDetails?.type || 'Animal'} Rescue</h2>
                      <p className="text-ca-status-urgent font-medium mb-3">{activeDispatch.animalDetails?.condition || 'Urgent'}</p>
                      <div className="bg-ca-bg-dashboard p-3 rounded-lg border border-slate-100 mb-4">
                        <p className="text-ca-text-subtle text-sm font-mono flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-ca-action-blue"/> 
                          Coords: {activeDispatch.petCoordinates?.coordinates[1]?.toFixed(4)}, {activeDispatch.petCoordinates?.coordinates[0]?.toFixed(4)}
                        </p>
                        <p className="text-ca-text-subtle text-xs mt-1 truncate">{activeDispatch.animalDetails?.description}</p>
                      </div>
                      <button 
                        onClick={() => setShowResolveModal(true)}
                        className="w-full bg-ca-action-blue hover:opacity-90 text-white font-bold py-3 rounded-xl transition shadow-sm"
                      >
                        I have secured the pet
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-2xl h-64 flex flex-col items-center justify-center text-ca-status-success p-6 text-center">
                <div className="bg-green-200 p-4 rounded-full mb-3 animate-bounce">
                  <MapPin className="h-8 w-8 text-ca-status-success" />
                </div>
                <p className="text-lg font-bold">Listening for emergencies...</p>
                <p className="text-sm opacity-80">Stay near your device. We will notify you via Push Notification.</p>
              </div>
            )}
          </div>

          {/* Sidebar: Credentials & Stats */}
          <div className="space-y-6">
            {/* Certificate Card */}
            <div className="bg-ca-bg-surface rounded-2xl shadow-sm border border-ca-border p-6">
              <h3 className="font-bold text-ca-text-main mb-4 border-b pb-2">My Credentials</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-blue-100 p-2 rounded-full">
                  <ShieldCheck className="h-6 w-6 text-ca-action-blue" />
                </div>
                <div>
                  <p className="text-sm font-bold text-ca-text-main">Verified Rescuer</p>
                  <p className="text-xs text-ca-text-subtle">
                    {user?.certification?.certificateId ? `ID: ${user.certification.certificateId}` : 'ID: Pending Approval'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => navigate('/volunteer/credentials')}
                className="w-full border border-ca-border hover:bg-ca-bg-dashboard text-ca-text-main text-sm font-medium py-2 rounded-lg transition"
              >
                View / Download PDF
              </button>
            </div>

            {/* Quick Stats */}
            <div className="bg-slate-800 text-white rounded-2xl shadow-sm p-6">
              <h3 className="font-bold mb-4 opacity-90">My Impact</h3>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-4xl font-black text-blue-400">{stats.totalRescues}</p>
                  <p className="text-xs opacity-70 uppercase tracking-wider mt-1">Total Rescues</p>
                </div>
                <CheckCircle className="h-8 w-8 opacity-20" />
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Resolution Modal (Z-Index Overlay) */}
      {showResolveModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-ca-bg-surface rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold text-ca-text-main mb-2">Mark as Rescued</h2>
            <p className="text-ca-text-subtle text-sm mb-6">Upload a photo to confirm the pet is safe and update the Gov Body.</p>
            
            <label className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-ca-text-subtle mb-6 cursor-pointer hover:bg-ca-bg-dashboard transition relative overflow-hidden">
              {photo ? (
                <div className="text-green-600 flex flex-col items-center">
                  <CheckCircle className="h-10 w-10 mb-2" />
                  <p className="font-medium text-sm text-center">Photo Selected:<br/>{photo.name}</p>
                </div>
              ) : (
                <>
                  <Camera className="h-10 w-10 mb-2 text-slate-400" />
                  <p className="font-medium">Tap to upload "Safe" photo</p>
                </>
              )}
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => setPhoto(e.target.files[0])}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                required
              />
            </label>

            <textarea 
              placeholder="Add brief medical notes or condition details..." 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-ca-border rounded-xl p-3 mb-6 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              rows="3"
            ></textarea>

            <div className="flex gap-3">
              <button 
                type="button"
                onClick={() => setShowResolveModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-ca-text-main font-bold py-3 rounded-xl transition"
              >
                Cancel
              </button>
              <button 
                onClick={handleResolve}
                disabled={isSubmitting}
                className="flex-1 bg-ca-status-success hover:opacity-90 text-white font-bold py-3 rounded-xl transition shadow-md disabled:opacity-50"
              >
                {isSubmitting ? 'Uploading...' : 'Submit Rescue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
