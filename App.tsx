import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabaseClient';
import { AuthPage } from './components/auth/AuthPage';
import { Property, ViewState, FilterState, VisitRequest, RequestStatus, User } from './types';
import { PropertyCard } from './components/PropertyCard';
import { PropertyCardSkeleton } from './components/PropertyCardSkeleton';
import { PropertyDetail } from './components/PropertyDetail';
import { AddListingModal } from './components/AddListingModal';
import { Dashboard } from './components/Dashboard';
import { Layout } from './components/Layout';
import { HappyClientsPage } from './components/HappyClientsPage';
import { AdminDashboard } from './components/AdminDashboard';
import GlassCard from './components/ui/GlassCard';
import { ChatWidget } from './components/chat/ChatWidget';
import { StudentDashboard } from './components/StudentDashboard';
import { FilterModal } from './components/FilterModal';
import { Navbar } from './components/Navbar';
import { Search, Plus, Home, Filter, Sparkles, X, RotateCcw, Globe, Briefcase, ChevronUp, ChevronDown, UserCircle2, ArrowRightLeft, Clock, LayoutDashboard, Crown, Heart, GraduationCap } from 'lucide-react';
import { CURRENCIES, CurrencyCode, detectUserCurrency } from './services/currencyService';
import { motion } from 'framer-motion';

// Mock Defaults for initial state only
const DEFAULT_TENANT_IMAGE = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix';


// Mock Users
const CURRENT_LANDLORD: User = {
  id: 'owner1',
  name: 'Tunde Bakare',
  role: 'LANDLORD',
  image: 'https://picsum.photos/seed/tunde/200'
};

const CURRENT_TENANT: User = {
  id: 'tenant1',
  name: 'Chioma Ajayi',
  role: 'TENANT',
  image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Chioma%20Ajayi&gender=female', // Female avatar
  email: 'chioma.ajayi@example.com',
  phone: '+250 788 123 456',
  location: 'Dakar, Senegal',
  gender: 'female'
};

const ALL_AMENITIES = ['24/7 Power', 'Swimming Pool', 'Gym', 'Security', 'Garden', 'Fibre Internet', 'Solar Heating', 'DSQ', 'Parking', 'Pet Friendly'];

const App: React.FC = () => {
  // Start with null user to trigger Auth flow
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>(ViewState.AUTH);

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>(detectUserCurrency());

  const [chatTarget, setChatTarget] = useState<{ id: string, name: string } | null>(null);

  const [requests, setRequests] = useState<VisitRequest[]>([]);
  const [isScrolled, setIsScrolled] = useState(false);

  // FETCH DATA
  useEffect(() => {
    fetchProperties();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []); // Run once on mount

  useEffect(() => {
    if (currentUser) {
      fetchRequests();
    }
  }, [currentUser]);

  const fetchProperties = async () => {
    setLoadingProperties(true);
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading properties:', error);
    } else {
      const populatedProps = await Promise.all(data.map(async (p: any) => {
        const { data: owner } = await supabase.from('profiles').select('name, image, phone').eq('id', p.owner_id).single();
        return {
          ...p,
          ownerName: owner?.name || 'Unknown',
          ownerImage: owner?.image || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Unknown',
          ownerPhone: owner?.phone,
          amenities: p.amenities || [],
          images: p.images || [],
          accessibilityFeatures: p.accessibilityFeatures || []
        } as Property;
      }));
      setProperties(populatedProps);
    }
    setLoadingProperties(false);
  };

  const fetchRequests = async () => {
    if (!currentUser) return;
    const { data, error } = await supabase
      .from('visit_requests')
      .select(`
            *,
            properties (title, images),
            profiles:tenant_id (name) 
        `);

    if (!error && data) {
      const formattedRequests: VisitRequest[] = data.map((r: any) => ({
        id: r.id,
        propertyId: r.property_id,
        propertyTitle: r.properties?.title || 'Unknown Property',
        propertyImage: r.properties?.images?.[0] || '',
        tenantId: r.tenant_id,
        tenantName: r.profiles?.name || 'Unknown Tenant',
        landlordId: r.landlord_id,
        status: r.status,
        date: new Date(r.created_at).toLocaleDateString()
      }));
      setRequests(formattedRequests);
    }
  };

  // AUTH LISTENER
  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchProfile(session.user.id, session.user.email!);
      } else {
        setView(ViewState.AUTH);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchProfile(session.user.id, session.user.email!);
      } else {
        setCurrentUser(null);
        setView(ViewState.AUTH);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string, email: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (data) {
      setCurrentUser({
        id: data.id,
        name: data.name || email.split('@')[0],
        role: data.role || 'TENANT', // Default fallback
        image: data.image || DEFAULT_TENANT_IMAGE,
        email: email
      });
      // Role-Based Redirect
      if (data.role === 'LANDLORD') {
        setView(ViewState.DASHBOARD);
      } else if (data.role === 'ADMIN') {
        setView(ViewState.ADMIN_DASHBOARD);
      } else if (data.role === 'STUDENT') {
        setView(ViewState.STUDENT_DASHBOARD);
      } else {
        setView(ViewState.HOME);
      }
    } else {
      // Fallback if profile missing (shouldn't happen with new flow)
      const role = 'TENANT';
      setCurrentUser({
        id: userId,
        name: email.split('@')[0],
        role: role,
        image: DEFAULT_TENANT_IMAGE,
        email: email
      });
      setView(ViewState.HOME);
    }
  };

  // Derived state (safe check for null user)
  const tenantRequests = currentUser ? requests.filter(r => r.tenantId === currentUser.id) : [];
  const activeRequests = tenantRequests.filter(r => r.status === 'PENDING' || r.status === 'ACCEPTED');
  const canRequest = activeRequests.length < 3;


  const [filters, setFilters] = useState<FilterState>({
    search: '',
    minPrice: 0,
    maxPrice: 10000,
    type: 'All',
    minBeds: 0,
    minBaths: 0,
    amenities: [],
  });

  const handleLogout = async () => {
    // Sign out
    await supabase.auth.signOut();
    // Auth listener will handle state update to null and view to AUTH
  };

  const handlePropertyClick = (property: Property) => {
    setSelectedProperty(property);
    setView(ViewState.DETAIL);
    window.scrollTo(0, 0);
  };

  const handleBackToHome = () => {
    setSelectedProperty(null);
    setView(ViewState.HOME);
  };

  const handleEditProperty = (property: Property) => {
    setEditingProperty(property);
    setIsModalOpen(true);
  };

  const handleAddListing = async (newProperty: Property) => {
    // AddListingModal handles Supabase interaction. We just update local state here.
    const prop: Property = {
      ...newProperty,
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      ownerImage: currentUser.image
    };

    if (editingProperty) {
      // Update existing
      setProperties(properties.map(p => p.id === prop.id ? prop : p));
      if (selectedProperty && selectedProperty.id === prop.id) {
        setSelectedProperty(prop);
      }
      setEditingProperty(null);
    } else {
      // Add new
      setProperties([prop, ...properties]);
    }
    setIsModalOpen(false);

    if (!editingProperty) {
      setView(ViewState.HOME);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this property?")) {
      // Optimistic update
      setProperties(properties.filter(p => p.id !== id));

      const { error } = await supabase.from('properties').delete().eq('id', id);
      if (error) {
        console.error("Error deleting property:", error);
        alert(`Failed to delete property: ${error.message} (Code: ${error.code})`);
        // Revert optimistic update
        fetchProperties();
      }
    }
  }

  // -- REQUEST LOGIC --
  const handleRequestVisit = (property: Property) => {
    if (currentUser.role !== 'TENANT') return;

    if (!canRequest) {
      alert("You have reached the maximum of 3 active requests. Please complete or cancel an existing request.");
      return;
    }

    const newRequest: VisitRequest = {
      id: Date.now().toString(),
      propertyId: property.id,
      propertyTitle: property.title,
      propertyImage: property.images[0],
      tenantId: currentUser.id,
      tenantName: currentUser.name,
      landlordId: property.ownerId,
      status: 'PENDING',
      date: new Date().toLocaleDateString()
    };
    setRequests([...requests, newRequest]);
    setView(ViewState.DASHBOARD); // Redirect to dashboard after request
  };

  // -- STATUS UPDATES --
  const updateRequestStatus = async (id: string, newStatus: RequestStatus) => {
    // Optimistic Update
    setRequests(requests.map(r => r.id === id ? { ...r, status: newStatus } : r));

    const { error } = await supabase
      .from('visit_requests')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status");
      fetchRequests(); // Revert
    }
  };

  const removeRequest = async (id: string) => {
    // Optimistic Update
    setRequests(requests.filter(r => r.id !== id));

    const { error } = await supabase
      .from('visit_requests')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting request:", error);
      alert("Failed to delete request");
      fetchRequests();
    }
  };


  // Filter Logic
  const filteredProperties = properties.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      p.city.toLowerCase().includes(filters.search.toLowerCase());
    const matchesPrice = p.price >= filters.minPrice && p.price <= filters.maxPrice;
    const matchesType = filters.type === 'All' || p.type === filters.type;
    const matchesBeds = p.bedrooms >= filters.minBeds;
    const matchesBaths = p.bathrooms >= filters.minBaths;
    const matchesAmenities = filters.amenities.every(filterAmenity =>
      p.amenities.some(propAmenity => propAmenity.includes(filterAmenity))
    );

    return matchesSearch && matchesPrice && matchesType && matchesBeds && matchesBaths && matchesAmenities;
  });

  if (view === ViewState.AUTH || !currentUser) {
    return <AuthPage onAuthSuccess={() => { }} />;
  }

  if (view === ViewState.ADMIN_DASHBOARD) {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  return (
    <Layout>
      <Navbar
        currentUser={currentUser}
        view={view}
        setView={setView}
        filters={filters}
        setFilters={setFilters}
        currency={currency}
        setCurrency={setCurrency}
        isScrolled={isScrolled}
        onLogout={handleLogout}
        onShowFilters={() => setShowAdvancedFilters(true)}
      />

      {/* Main Content */}
      <main className="flex-grow flex flex-col max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-24 md:pb-12 pt-8">

        {view === ViewState.HOME && (
          <div className="h-full">
            {/* Listings Content */}
            <div className="flex-1">
              <div className="mb-10 animate-fade-in flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-3 tracking-tight">
                    {currentUser.role === 'LANDLORD' ? 'Market Overview' : 'Find Your Sanctuary'}
                  </h2>
                  <p className="text-lg text-gray-500 font-medium max-w-2xl">
                    Discover premium properties curated for your lifestyle.
                  </p>
                </div>
              </div>

              {loadingProperties ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                  {[1, 2, 3, 4, 5, 6].map(i => <PropertyCardSkeleton key={i} />)}
                </div>
              ) : filteredProperties.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                  {filteredProperties.map((property, idx) => (
                    <div key={property.id} className="animate-slide-up" style={{ animationDelay: `${idx * 100}ms` }}>
                      <PropertyCard property={property} onClick={handlePropertyClick} currency={currency} />
                    </div>
                  ))}
                </div>
              ) : (
                <GlassCard className="text-center py-24 border-dashed border-2 border-primary-100 bg-white/50">
                  <div className="bg-primary-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                    <Home className="w-10 h-10 text-primary-400" />
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-gray-900">No properties found</h3>
                  <p className="text-gray-500 mt-2 text-lg">Try adjusting your filters to find what you're looking for.</p>
                  <button
                    onClick={() => setFilters({ ...filters, search: '', minPrice: 0, maxPrice: 10000, type: 'All' })}
                    className="mt-8 px-8 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 hover:scale-105 transition-all shadow-lg shadow-gray-900/20"
                  >
                    Clear Filters
                  </button>
                </GlassCard>
              )}
            </div>
          </div>
        )}

        {view === ViewState.DETAIL && selectedProperty && (
          <div className="flex-1 animate-fade-in">
            <PropertyDetail
              property={selectedProperty}
              onBack={handleBackToHome}
              currency={currency}
              onRequestVisit={handleRequestVisit}
              requestStatus={requests.find(r => r.propertyId === selectedProperty.id && r.tenantId === currentUser.id)?.status}
              canRequest={canRequest}
              activeRequestCount={activeRequests.length}
              user={currentUser}
              onEdit={handleEditProperty}
              onContactLandlord={(id, name) => setChatTarget({ id, name })}
            />
          </div>
        )}

        {view === ViewState.HAPPY_CLIENTS && (
          <div className="absolute inset-0 z-50 overflow-y-auto bg-white animate-fade-in">
            <HappyClientsPage onBack={handleBackToHome} />
          </div>
        )}

        {view === ViewState.DASHBOARD && (
          <div className="flex-1 animate-fade-in">
            <GlassCard className="h-full p-4 sm:p-6" intensity="low">
              <Dashboard
                user={currentUser}
                properties={properties}
                requests={requests}
                currency={currency}
                onStatusUpdate={updateRequestStatus}
                onCancelRequest={removeRequest}
                onDeleteProperty={handleDeleteProperty}
                onAddProperty={() => setIsModalOpen(true)}
                onEditProperty={handleEditProperty}
                onViewProperty={handlePropertyClick}
                onViewHappyClients={() => setView(ViewState.HAPPY_CLIENTS)}
                onGoHome={() => setView(ViewState.HOME)}
                onLogout={handleLogout}
              />
            </GlassCard>
          </div>
        )}

        {view === ViewState.STUDENT_DASHBOARD && currentUser && (
          <div className="flex-1 animate-fade-in">
            <StudentDashboard
              user={currentUser}
              properties={properties}
              requests={requests}
              currency={currency}
              onStatusUpdate={updateRequestStatus}
              onCancelRequest={removeRequest}
              onViewProperty={handlePropertyClick}
              onGoHome={handleBackToHome}
              onLogout={handleLogout}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      {
        isModalOpen && (
          <AddListingModal
            onClose={() => {
              setIsModalOpen(false);
              setEditingProperty(null);
            }}
            onSubmit={handleAddListing}
            initialData={editingProperty}
          />
        )
      }


      {/* Mobile Bottom Navigation */}
      {!isModalOpen && view !== ViewState.DETAIL && (
        <div className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 z-50 pb-safe">
          <div className="grid grid-cols-4 gap-1 p-2">
            <button
              onClick={() => setView(ViewState.HOME)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${view === ViewState.HOME && !selectedProperty ? 'text-primary-600 bg-primary-50' : 'text-gray-500'}`}
            >
              <Home className={`w-6 h-6 ${view === ViewState.HOME && !selectedProperty ? 'fill-current' : ''}`} />
              <span className="text-[10px] font-medium mt-1">
                {currentUser.role === 'TENANT' ? 'Discover' : 'Properties'}
              </span>
            </button>

            <button
              onClick={() => setView(ViewState.DASHBOARD)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${view === ViewState.DASHBOARD ? 'text-primary-600 bg-primary-50' : 'text-gray-500'}`}
            >
              <div className="relative">
                <LayoutDashboard className={`w-6 h-6 ${view === ViewState.DASHBOARD ? 'fill-current' : ''}`} />
                {currentUser.role === 'TENANT' && activeRequests.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-3.5 h-3.5 flex items-center justify-center rounded-full border border-white">
                    {activeRequests.length}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium mt-1">Dash</span>
            </button>

            {currentUser.role === 'STUDENT' && (
              <button
                onClick={() => setView(ViewState.STUDENT_DASHBOARD)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${view === ViewState.STUDENT_DASHBOARD ? 'text-primary-600 bg-primary-50' : 'text-gray-500'}`}
              >
                <GraduationCap className={`w-6 h-6 ${view === ViewState.STUDENT_DASHBOARD ? 'fill-current' : ''}`} />
                <span className="text-[10px] font-medium mt-1">Plan</span>
              </button>
            )}

            {currentUser.role === 'TENANT' && (
              <button
                onClick={() => setView(ViewState.SAVED)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${view === ViewState.SAVED ? 'text-primary-600 bg-primary-50' : 'text-gray-500'}`}
              >
                <Heart className={`w-6 h-6 ${view === ViewState.SAVED ? 'fill-current' : ''}`} />
                <span className="text-[10px] font-medium mt-1">Saved</span>
              </button>
            )}

            <button
              onClick={() => setView(ViewState.DASHBOARD)} /* Profile view (Dashboard has profile info) */
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${view === ViewState.DASHBOARD ? 'text-primary-600 bg-primary-50' : 'text-gray-500'}`}
            >
              <div className={`w-6 h-6 rounded-full overflow-hidden border ${view === ViewState.DASHBOARD ? 'border-primary-500' : 'border-gray-300'}`}>
                <img src={currentUser.image} alt="me" className="w-full h-full object-cover" />
              </div>
              <span className="text-[10px] font-medium mt-1">Profile</span>
            </button>
          </div>
        </div>
      )}

      {/* Chat Widget */}
      {
        currentUser && (
          <ChatWidget
            currentUser={currentUser}
            landlordId={chatTarget?.id}
            landlordName={chatTarget?.name}
            onClose={() => setChatTarget(null)}
          />
        )
      }

      <FilterModal
        isOpen={showAdvancedFilters}
        onClose={() => setShowAdvancedFilters(false)}
        filters={filters}
        setFilters={setFilters}
        currency={currency}
        allAmenities={ALL_AMENITIES}
      />

    </Layout >
  );
};

export default App;
