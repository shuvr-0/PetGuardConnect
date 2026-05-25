import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import usePetStore from '../store/usePetStore';

const Home = () => {
  const navigate = useNavigate();
  const { publicPets, fetchPublicPets, isLoading } = usePetStore();

  useEffect(() => {
    fetchPublicPets();
  }, [fetchPublicPets]);

  return (
    <div className="min-h-screen bg-tw-bg-main font-sans">
      {/* Hero Section */}
      <section className="bg-tw-primary text-white py-20 px-4 text-center">
        <h1 className="text-5xl font-bold mb-4 tracking-tight">PetGuard Connect</h1>
        <p className="text-xl mb-8 max-w-2xl mx-auto">
          A rapid response network for animal emergencies. Connect volunteers, government bodies, and civilians instantly.
        </p>
        <button 
          onClick={() => navigate('/report')}
          className="bg-tw-accent hover:opacity-90 text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg transition duration-300"
        >
          Report an Emergency
        </button>
      </section>

      {/* Success Stories Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-10 text-tw-text-dark">Success Stories</h2>
        
        {isLoading ? (
          <p className="text-center text-tw-text-muted text-lg">Loading stories...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {publicPets.length > 0 ? (
              publicPets.map((pet, idx) => (
                <div key={idx} className="bg-tw-bg-card rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-slate-100">
                  <img 
                    src={pet.photos?.[0] || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800'} 
                    alt="Rescued Pet" 
                    className="w-full h-56 object-cover"
                  />
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2 text-tw-text-dark flex items-center justify-between">
                      {pet.animalDetails?.type || 'Rescued Animal'}
                      <span className="text-tw-accent">♥</span>
                    </h3>
                    <p className="text-tw-text-muted text-sm">
                      {pet.animalDetails?.description || 'Found a loving home and is doing wonderfully!'}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-tw-text-muted text-lg">No success stories to display yet.</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
