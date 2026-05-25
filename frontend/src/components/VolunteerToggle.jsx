import React, { useState } from 'react';
import api from '../api/axios';
import useAuthStore from '../store/useAuthStore';
import { messaging } from '../utils/firebase';
import { getToken } from 'firebase/messaging';

const VolunteerToggle = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const user = useAuthStore(state => state.user);

  const handleToggle = async () => {
    if (!isAvailable) {
      setIsLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            await api.patch('/volunteers/status', {
              isAvailable: true,
              lat: pos.coords.latitude,
              lng: pos.coords.longitude
            });
            
            // Request Notification Permission and get token
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
              try {
                const fcmToken = await getToken(messaging, { vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY || 'YOUR_VAPID_KEY' });
                if (fcmToken) {
                  await api.patch('/volunteers/fcm-token', { fcmToken });
                }
              } catch (tokenError) {
                console.error('FCM Token error', tokenError);
              }
            }

            setIsAvailable(true);
          } catch (error) {
            console.error('Failed to update status', error);
            alert('Could not update status');
          } finally {
            setIsLoading(false);
          }
        },
        () => {
          alert('Geolocation is required to go active.');
          setIsLoading(false);
        }
      );
    } else {
      setIsLoading(true);
      try {
        await api.patch('/volunteers/status', { isAvailable: false });
        setIsAvailable(false);
      } catch (error) {
        console.error('Failed to update status', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (user?.role !== 'Volunteer') return null;

  return (
    <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow inline-block">
      <span className="font-semibold text-gray-700">Volunteer Status:</span>
      <button
        onClick={handleToggle}
        disabled={isLoading}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isAvailable ? 'bg-green-500' : 'bg-gray-300'}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isAvailable ? 'translate-x-6' : 'translate-x-1'}`}
        />
      </button>
      <span className="text-sm text-gray-500 font-medium">{isAvailable ? 'Active' : 'Offline'}</span>
    </div>
  );
};

export default VolunteerToggle;
