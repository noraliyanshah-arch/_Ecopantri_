import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Store as StoreType } from '../../types';
import { Star } from 'lucide-react';
import { Button } from '../ui/Button';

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

interface StoreMapComponentProps {
    stores: StoreType[];
    center: [number, number];
    zoom: number;
    onStoreClick?: (storeName: string) => void;
}

export const StoreMapComponent: React.FC<StoreMapComponentProps> = ({ stores, center, zoom, onStoreClick }) => {
    return (
        <div className="h-full w-full relative">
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
                {stores.map((store) => {
                    if (!store.latitude || !store.longitude) return null;
                    return (
                        <Marker key={store.id} position={[store.latitude, store.longitude]}>
                            <Popup className="store-popup">
                                <div className="w-[200px] p-1">
                                    <img
                                        src={store.image}
                                        alt={store.name}
                                        className="w-full h-24 object-cover rounded-lg mb-2"
                                    />
                                    <h3 className="font-black text-lg mb-1">{store.name}</h3>
                                    <div className="flex items-center gap-1 mb-2">
                                        <Star size={14} className="text-yellow-400 fill-yellow-400" />
                                        <span className="text-sm font-bold">{store.rating}</span>
                                        <span className="text-xs text-gray-500">({store.category})</span>
                                    </div>
                                    <div className="flex items-center justify-between mt-3">
                                        <span className={`text-xs font-bold ${store.isOpen ? 'text-green-600' : 'text-red-600'}`}>
                                            {store.isOpen ? 'Open' : 'Closed'}
                                        </span>
                                        <Button
                                            size="sm"
                                            className="h-8 px-3 text-xs"
                                            onClick={() => onStoreClick?.(store.name)}
                                        >
                                            View Items
                                        </Button>
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
};
