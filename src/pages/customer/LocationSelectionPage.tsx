import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, Crosshair, ArrowLeft, Loader2, Save } from 'lucide-react';
import { MapComponent } from '../../components/location/MapComponent';
import { Navbar } from '../../components/layout/Navbar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import debounce from 'lodash/debounce';

interface SearchResult {
    display_name: string;
    lat: string;
    lon: string;
    place_id: number;
}

export const LocationSelectionPage: React.FC = () => {
    const navigate = useNavigate();
    const { profile, user, refreshProfile } = useAuth();
    const [addressLabel, setAddressLabel] = useState('Home');

    // Default center (Skudai, Johor)
    const [location, setLocation] = useState<[number, number]>([1.5458, 103.6358]);
    const [address, setAddress] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isLocating, setIsLocating] = useState(false);

    useEffect(() => {
        if (profile?.latitude && profile?.longitude) {
            setLocation([profile.latitude, profile.longitude]);
            fetchAddress(profile.latitude, profile.longitude);
        }
    }, [profile]);

    const fetchAddress = async (lat: number, lon: number) => {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
            const data = await response.json();
            const displayName = data.display_name || 'Selected Location';
            setAddress(displayName);
            setSearchQuery(displayName); // Sync search box with marker location
        } catch (error) {
            console.error('Error fetching address:', error);
            setAddress('Location found (Address unavailable)');
        }
    };

    const debouncedSearch = useCallback(
        debounce(async (query: string) => {
            if (!query || query.length < 3) {
                setSearchResults([]);
                return;
            }
            setIsSearching(true);
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&countrycodes=my`);
                const data = await response.json();
                setSearchResults(data);
            } catch (error) {
                console.error('Search error:', error);
            } finally {
                setIsSearching(false);
            }
        }, 500),
        []
    );

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchQuery(value);
        debouncedSearch(value);
    };

    const handleResultSelect = (result: SearchResult) => {
        const lat = parseFloat(result.lat);
        const lon = parseFloat(result.lon);
        setLocation([lat, lon]);
        setAddress(result.display_name);
        setSearchQuery(result.display_name);
        setSearchResults([]);
    };

    const handleLocationSelect = useCallback((lat: number, lng: number) => {
        setLocation([lat, lng]);
        setAddress(''); // Clear old address to show 'Locating...'
        fetchAddress(lat, lng);
    }, []);

    const handleUseCurrentLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }

        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setLocation([latitude, longitude]);
                fetchAddress(latitude, longitude);
                setIsLocating(false);
            },
            (error) => {
                console.error("Error geolocating:", error);
                alert("Unable to retrieve your location");
                setIsLocating(false);
            }
        );
    };

    const handleSave = async () => {
        if (!user) return;
        setIsSaving(true);
        try {
            await authService.addAddress(user.id, {
                label: addressLabel,
                address: address,
                latitude: location[0],
                longitude: location[1],
                is_primary: true
            });
            await refreshProfile();
            // Small delay to ensure DB consistency before navigation
            setTimeout(() => {
                setIsSaving(false);
                navigate('/customer/profile');
            }, 500);
        } catch (error: any) {
            console.error('Error saving location:', error);
            alert(`Failed to save location: ${error.message || 'Unknown error'}`);
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Navbar userType="customer" />

            {/* Hero Section */}
            <div className="bg-[#D14343] text-white py-12 px-6 shadow-xl relative z-20">
                <div className="max-w-7xl mx-auto">
                    <button
                        onClick={() => navigate('/customer/profile')}
                        className="flex items-center gap-2 mb-6 opacity-90 hover:opacity-100 transition-all font-bold"
                    >
                        <ArrowLeft size={20} />
                        Back to Profile
                    </button>

                    <h1 className="text-4xl md:text-5xl font-black mb-2">Set your location</h1>
                    <p className="text-xl opacity-90 mb-8">Tell us where to deliver your surplus treats</p>

                    <div className="max-w-3xl relative">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search your street address..."
                                value={searchQuery}
                                onChange={handleSearchChange}
                                className="w-full pl-12 pr-4 py-4 rounded-2xl text-gray-900 text-lg font-medium focus:outline-none focus:ring-4 focus:ring-white/30 shadow-2xl"
                            />
                            {isSearching && (
                                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                                    <Loader2 className="animate-spin text-gray-400" size={20} />
                                </div>
                            )}
                        </div>

                        {/* Search Results Dropdown */}
                        {searchResults.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl overflow-hidden shadow-2xl border border-gray-100 z-50">
                                {searchResults.map((result) => (
                                    <button
                                        key={result.place_id}
                                        onClick={() => handleResultSelect(result)}
                                        className="w-full px-6 py-4 text-left hover:bg-gray-50 flex items-start gap-3 border-b border-gray-50 last:border-0 transition-colors"
                                    >
                                        <MapPin className="text-gray-400 mt-1 shrink-0" size={18} />
                                        <span className="text-gray-900 font-medium">{result.display_name}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 lg:p-10 -mt-6">
                <div className="grid lg:grid-cols-3 gap-8 h-[calc(100vh-350px)] lg:h-[600px]">
                    {/* Map Column */}
                    <div className="lg:col-span-2 relative">
                        <Card className="h-full w-full overflow-hidden border-0 shadow-2xl rounded-3xl group">
                            <MapComponent
                                center={location}
                                zoom={15}
                                onLocationSelect={handleLocationSelect}
                                showSearch={false}
                                showLocateMe={false}
                            />

                            {/* Floating Map Controls */}
                            <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
                                <Button
                                    onClick={handleUseCurrentLocation}
                                    variant="outline"
                                    className="bg-white/90 backdrop-blur-md border-0 shadow-xl w-12 h-12 p-0 rounded-2xl hover:bg-white"
                                    title="Use My Current Location"
                                    disabled={isLocating}
                                >
                                    {isLocating ? <Loader2 className="animate-spin" size={24} /> : <Crosshair size={24} className="text-[#D14343]" />}
                                </Button>
                            </div>
                        </Card>
                    </div>

                    {/* Info Sidebar */}
                    <div className="flex flex-col gap-6">
                        <Card className="p-6 bg-white shadow-xl rounded-3xl border-0">
                            <h2 className="text-xl font-black mb-4 flex items-center gap-2">
                                <MapPin className="text-[#D14343]" size={24} />
                                Delivery Details
                            </h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-bold text-gray-400 uppercase tracking-wider">Address Label</label>
                                    <div className="flex gap-2 mt-1 mb-4">
                                        {['Home', 'Work', 'Other'].map((l) => (
                                            <button
                                                key={l}
                                                onClick={() => setAddressLabel(l)}
                                                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${addressLabel === l
                                                    ? 'bg-[#D14343] text-white shadow-lg'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                    }`}
                                            >
                                                {l}
                                            </button>
                                        ))}
                                    </div>

                                    <label className="text-sm font-bold text-gray-400 uppercase tracking-wider">Address</label>
                                    <p className="mt-1 text-gray-900 font-bold leading-tight">
                                        {address || "Locating..."}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-bold text-gray-400 uppercase tracking-wider">Latitude</label>
                                        <div className="mt-1 px-3 py-2 bg-gray-50 rounded-xl text-gray-600 font-mono text-sm">
                                            {location[0].toFixed(6)}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-bold text-gray-400 uppercase tracking-wider">Longitude</label>
                                        <div className="mt-1 px-3 py-2 bg-gray-50 rounded-xl text-gray-600 font-mono text-sm">
                                            {location[1].toFixed(6)}
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <Button
                                        variant="primary"
                                        className="w-full py-4 text-lg bg-[#D14343] hover:bg-[#b03535]"
                                        onClick={handleSave}
                                        disabled={isSaving}
                                    >
                                        {isSaving ? (
                                            <Loader2 className="animate-spin" size={20} />
                                        ) : (
                                            <>
                                                <Save size={20} />
                                                Save Location
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </Card>

                        <div className="bg-[#D14343]/10 p-6 rounded-3xl">
                            <h3 className="text-sm font-bold text-[#D14343] uppercase mb-2">Pro Tip</h3>
                            <p className="text-sm text-gray-700 leading-relaxed font-medium">
                                Drag the marker or click anywhere on the map to fine-tune your exact delivery spot!
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};
