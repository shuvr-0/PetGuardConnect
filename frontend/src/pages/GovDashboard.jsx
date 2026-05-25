import React, { useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import api from '../api/axios';

const GovDashboard = () => {
  const [activeEmergency, setActiveEmergency] = useState(null);
  const [nearbyVolunteers, setNearbyVolunteers] = useState([]);
  const [dismissedIds, setDismissedIds] = useState(new Set());

  const fetchActiveEmergencies = async () => {
    try {
      const res = await api.get('/reports/active');
      if (res.data.length > 0) {
        // Find the first report that hasn't been dismissed locally
        const report = res.data.find(r => !dismissedIds.has(r._id));
        if (report && !activeEmergency) {
          setActiveEmergency({
            reportId: report._id,
            coordinates: report.petCoordinates.coordinates,
            animalDetails: report.animalDetails
          });
          const audio = new Audio('/siren.mp3');
          audio.play().catch(e => console.log('Audio play error:', e));
        }
      }
    } catch (error) {
      console.error('Failed to fetch emergencies', error);
    }
  };

  useEffect(() => {
    // Initial fetch and polling fallback
    fetchActiveEmergencies();
    const interval = setInterval(fetchActiveEmergencies, 5000);

    // Initialize Pusher
    let pusher, channel;
    try {
      if (import.meta.env.VITE_PUSHER_KEY && import.meta.env.VITE_PUSHER_KEY !== 'PUSHER_KEY_PLACEHOLDER') {
        pusher = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
          cluster: import.meta.env.VITE_PUSHER_CLUSTER || 'PUSHER_CLUSTER_PLACEHOLDER'
        });

        channel = pusher.subscribe('rescue-channel');
        channel.bind('new-emergency', (data) => {
          if (!dismissedIds.has(data.reportId)) {
            setActiveEmergency(data);
            const audio = new Audio('/siren.mp3');
            audio.play().catch(e => console.log('Audio play error:', e));
          }
        });
      }
    } catch(e) {
      console.log('Pusher local init skipped.');
    }

    return () => {
      clearInterval(interval);
      if (channel) {
        channel.unbind_all();
        channel.unsubscribe();
      }
    };
  }, [activeEmergency, dismissedIds]);

  const handleDismiss = () => {
    if (activeEmergency) {
      setDismissedIds(prev => new Set(prev).add(activeEmergency.reportId));
      setActiveEmergency(null);
    }
  };

  const handleMatchVolunteer = async () => {
    if (!activeEmergency) return;
    try {
      const [lng, lat] = activeEmergency.coordinates;
      const res = await api.get(`/dispatch/nearby?lat=${lat}&lng=${lng}`);
      setNearbyVolunteers(res.data);
    } catch (error) {
      console.error('Error fetching volunteers', error);
    }
  };

  const handleAssign = async (volunteerId) => {
    try {
      await api.post('/dispatch/assign', {
        reportId: activeEmergency.reportId,
        volunteerId
      });
      alert('Volunteer Dispatched!');
      setActiveEmergency(null);
      setNearbyVolunteers([]);
    } catch (error) {
      console.error('Error assigning', error);
      alert('Assignment failed');
    }
  };

  return (
    <div className="p-8 min-h-screen bg-gray-50">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Dispatch Center</h1>
      
      {activeEmergency && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white border-4 border-red-600 rounded-xl p-8 max-w-lg w-full text-center shadow-2xl relative">
            <div className="animate-pulse absolute top-4 right-4 h-4 w-4 bg-red-600 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.8)]"></div>
            <h2 className="text-4xl font-extrabold text-red-600 mb-6 uppercase tracking-wider">Emergency Alert</h2>
            
            <div className="bg-gray-100 p-4 rounded-lg text-left mb-6">
              <p className="text-lg mb-2"><strong className="text-gray-700">Animal:</strong> <span className="font-semibold">{activeEmergency.animalDetails.type}</span></p>
              <p className="text-lg"><strong className="text-gray-700">Condition:</strong> <span className="font-semibold text-red-500">{activeEmergency.animalDetails.condition}</span></p>
            </div>
            
            <button 
              onClick={handleMatchVolunteer}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg mb-4 transition duration-300 shadow-md"
            >
              Auto-Match Nearest Volunteer
            </button>
            
            {nearbyVolunteers.length > 0 && (
              <div className="mt-6 text-left">
                <h3 className="font-bold text-gray-800 mb-3 text-lg border-b pb-2">Available Volunteers</h3>
                <ul className="space-y-3 max-h-48 overflow-y-auto pr-2">
                  {nearbyVolunteers.map(vol => (
                    <li key={vol._id} className="flex justify-between items-center bg-white border shadow-sm p-3 rounded-lg hover:shadow-md transition">
                      <span className="font-medium text-gray-800">{vol.name}</span>
                      <button 
                        onClick={() => handleAssign(vol._id)}
                        className="bg-green-500 hover:bg-green-600 text-white font-semibold text-sm px-4 py-2 rounded-md transition"
                      >
                        Dispatch
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            <button 
              onClick={handleDismiss}
              className="mt-6 text-gray-500 hover:text-gray-700 hover:underline font-medium"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
      
      {!activeEmergency && (
        <div className="text-center text-gray-500 mt-32">
          <p className="text-2xl font-light mb-4">Listening for incoming emergencies...</p>
          <div className="mt-8 animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      )}
    </div>
  );
};

export default GovDashboard;
