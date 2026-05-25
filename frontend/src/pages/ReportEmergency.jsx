import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const LocationMarker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <Marker position={position} />
  );
};

const ReportEmergency = () => {
  const [position, setPosition] = useState({ lat: 23.8103, lng: 90.4125 }); // Default Dhaka
  const [animalType, setAnimalType] = useState('Dog');
  const [condition, setCondition] = useState('Urgent');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => console.warn('Geolocation denied, using default')
    );
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('type', animalType);
      formData.append('condition', condition);
      formData.append('description', description);
      formData.append('lat', position.lat);
      formData.append('lng', position.lng);
      if (photo) {
        formData.append('photo', photo); // Changed back to 'photo' to match upload.single('photo')
      }

      await api.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      alert('Emergency reported successfully!');
      navigate('/');
    } catch (error) {
      console.error('Report submission failed:', error);
      alert('Submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded-lg mt-10">
      <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Report an Emergency</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Animal Type</label>
              <select value={animalType} onChange={(e) => setAnimalType(e.target.value)} className="w-full p-3 border rounded">
                <option value="Dog">Dog</option>
                <option value="Cat">Cat</option>
                <option value="Bird">Bird</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Condition</label>
              <select value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full p-3 border rounded">
                <option value="Urgent">Urgent</option>
                <option value="Stable">Stable</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="4" className="w-full p-3 border rounded" required></textarea>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Upload Photo</label>
              <input type="file" onChange={(e) => setPhoto(e.target.files[0])} className="w-full p-2 border rounded" accept="image/*" />
            </div>
          </div>

          <div className="h-[400px] w-full rounded overflow-hidden shadow-inner z-0 relative">
            <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <LocationMarker position={position} setPosition={setPosition} />
            </MapContainer>
            <p className="text-sm text-gray-500 mt-2 text-center absolute bottom-2 w-full bg-white/80 p-1 z-10">
              Click anywhere on the map to pin the exact location.
            </p>
          </div>
        </div>

        <button type="submit" disabled={isSubmitting} className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition duration-300">
          {isSubmitting ? 'Submitting...' : 'Submit Report'}
        </button>
      </form>
    </div>
  );
};

export default ReportEmergency;
