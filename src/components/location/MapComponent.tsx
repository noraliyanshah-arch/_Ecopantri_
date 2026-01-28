import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Search, Crosshair, Loader2, MapPin } from 'lucide-react';
import debounce from 'lodash/debounce';

// Fix for default marker icon in Leaflet + Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapComponentProps {
    center: [number, number];
    zoom: number;
    onLocationSelect: (lat: number, lng: number) => void;
    showSearch?: boolean;
    showLocateMe?: boolean;
}

interface SearchResult {
    display_name: string;
    lat: string;
    lon: string;
    place_id: number;
}

// Sub-component to handle map clicks and moving marker
const LocationMarker = ({ position, setPosition, onLocationSelect }: {
    position: [number, number];
    setPosition: (pos: [number, number]) => void;
    onLocationSelect: (lat: number, lng: number) => void;
}) => {
    const map = useMap();

    useMapEvents({
        click(e) {
            const newPos: [number, number] = [e.latlng.lat, e.latlng.lng];
            setPosition(newPos);
            onLocationSelect(e.latlng.lat, e.latlng.lng);
            map.flyTo(e.latlng, map.getZoom());
        },
    });

    const eventHandlers = useMemo(
        () => ({
            dragend(e: any) {
                const marker = e.target;
                if (marker != null) {
                    const { lat, lng } = marker.getLatLng();
                    setPosition([lat, lng]);
                    onLocationSelect(lat, lng);
                }
            },
        }),
        [setPosition, onLocationSelect],
    );

    return (
        <Marker
            draggable={true}
            eventHandlers={eventHandlers}
            position={position}
        >
        </Marker>
    );
};

// Sub-component to center map when profile/search location changes
const ChangeView = ({ center }: { center: [number, number] }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, map.getZoom());
    }, [center, map]);
    return null;
};

export const MapComponent: React.FC<MapComponentProps> = ({
    center,
    zoom,
    onLocationSelect,
    showSearch = true,
    showLocateMe = true
}) => {
    const [position, setPosition] = useState<[number, number]>(center);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isLocating, setIsLocating] = useState(false);

    useEffect(() => {
        setPosition(center);
    }, [center]);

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
        const newPos: [number, number] = [lat, lon];
        setPosition(newPos);
        onLocationSelect(lat, lon);
        setSearchQuery(result.display_name);
        setSearchResults([]);
    };

    const handleUseCurrentLocation = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }

        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                const newPos: [number, number] = [latitude, longitude];
                setPosition(newPos);
                onLocationSelect(latitude, longitude);
                setIsLocating(false);
                // Also optionally reverse geocode to update search box
                fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
                    .then(res => res.json())
                    .then(data => setSearchQuery(data.display_name || ''))
                    .catch(console.error);
            },
            (error) => {
                console.error("Error geolocating:", error);
                alert("Unable to retrieve your location");
                setIsLocating(false);
            }
        );
    };

    return (
        <div className="h-full w-full relative">
            {/* Map Controls Overlay */}
            <div className="absolute top-4 left-4 right-14 z-[1000] space-y-2">
                {showSearch && (
                    <div className="relative">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search location..."
                                value={searchQuery}
                                onChange={handleSearchChange}
                                className="w-full pl-10 pr-10 py-2 bg-white border-0 rounded-xl shadow-lg shadow-black/5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#bb2233]"
                            />
                            {isSearching && (
                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                    <Loader2 className="animate-spin text-gray-400" size={16} />
                                </div>
                            )}
                        </div>

                        {/* Search Results */}
                        {searchResults.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl overflow-hidden shadow-xl border border-gray-100 max-h-[200px] overflow-y-auto">
                                {searchResults.map((result) => (
                                    <button
                                        key={result.place_id}
                                        onClick={() => handleResultSelect(result)}
                                        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-start gap-2 border-b border-gray-50 last:border-0 transition-colors"
                                    >
                                        <MapPin className="text-gray-400 mt-1 shrink-0" size={14} />
                                        <span className="text-xs text-gray-700 font-medium line-clamp-2">{result.display_name}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {showLocateMe && (
                <div className="absolute top-4 right-4 z-[1000]">
                    <button
                        onClick={handleUseCurrentLocation}
                        className="bg-white p-2.5 rounded-xl shadow-lg shadow-black/5 text-[#bb2233] hover:bg-gray-50 transition-colors"
                        title="Use My Current Location"
                        disabled={isLocating}
                    >
                        {isLocating ? <Loader2 className="animate-spin" size={20} /> : <Crosshair size={20} />}
                    </button>
                </div>
            )}

            <MapContainer
                center={center}
                zoom={zoom}
                scrollWheelZoom={true}
                className="h-full w-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker position={position} setPosition={setPosition} onLocationSelect={onLocationSelect} />
                <ChangeView center={position} />
            </MapContainer>
        </div>
    );
};

