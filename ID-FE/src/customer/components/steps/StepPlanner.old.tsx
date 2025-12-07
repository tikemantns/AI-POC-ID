import React, { useState, useEffect, useRef } from 'react';
import customerApi from '../../lib/customerApi';
import type { Package, Room, SelectedRoom } from '../../../shared/types/customer.types';
import { 
    MessageSquare, Send, Layout, ChevronRight, Map, Home, BedDouble, 
    Armchair, Utensils, Sun, Coffee, DoorOpen, Check, ZoomIn, ZoomOut, 
    Maximize, Sparkles, Shield
} from 'lucide-react';

interface StepPlannerProps {
    onNext: (data: { selectedRooms: SelectedRoom[]; selectedPackage: string }) => void;
    onBack: () => void;
    initialData?: {
        selectedRooms: SelectedRoom[];
        selectedPackage: string;
    };
}

interface ChatMessage {
    id: string;
    text: string;
    sender: 'bot' | 'user';
    options?: Array<{ id: string; name: string; icon?: string }>;
    roomId?: string;
    timestamp: Date;
}

interface RoomDisplay {
    id: string;
    label: string;
    image: string;
    icon: React.ReactNode;
    data?: Room;
}

const StepPlanner: React.FC<StepPlannerProps> = ({ onNext, onBack, initialData }) => {
    const [packages, setPackages] = useState<Package[]>([]);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [selectedPackage, setSelectedPackage] = useState(initialData?.selectedPackage || '');
    const [selectedRooms, setSelectedRooms] = useState<SelectedRoom[]>(
        initialData?.selectedRooms || []
    );
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [packagesRes, roomsRes] = await Promise.all([
                customerApi.config.getPackages(),
                customerApi.config.getRooms(),
            ]);

            setPackages(packagesRes.data.packages || []);
            setRooms(roomsRes.data.rooms || []);
        } catch (err) {
            console.error('Failed to fetch data:', err);
            setError('Failed to load packages and rooms');
        } finally {
            setIsLoading(false);
        }
    };

    const toggleRoom = (room: Room) => {
        const existingIndex = selectedRooms.findIndex((r) => r.roomId === room._id);

        if (existingIndex >= 0) {
            setSelectedRooms(selectedRooms.filter((r) => r.roomId !== room._id));
        } else {
            setSelectedRooms([
                ...selectedRooms,
                {
                    roomId: room._id,
                    roomName: room.name,
                    furnitureSelections: [],
                    addOnSelections: [],
                },
            ]);
        }
    };

    const toggleFurniture = (roomId: string, furnitureId: string) => {
        setSelectedRooms(
            selectedRooms.map((room) => {
                if (room.roomId === roomId) {
                    const hasItem = room.furnitureSelections.includes(furnitureId);
                    return {
                        ...room,
                        furnitureSelections: hasItem
                            ? room.furnitureSelections.filter((id) => id !== furnitureId)
                            : [...room.furnitureSelections, furnitureId],
                    };
                }
                return room;
            })
        );
    };

    const toggleAddOn = (roomId: string, addOnId: string) => {
        setSelectedRooms(
            selectedRooms.map((room) => {
                if (room.roomId === roomId) {
                    const hasItem = room.addOnSelections.includes(addOnId);
                    return {
                        ...room,
                        addOnSelections: hasItem
                            ? room.addOnSelections.filter((id) => id !== addOnId)
                            : [...room.addOnSelections, addOnId],
                    };
                }
                return room;
            })
        );
    };

    const handleSubmit = () => {
        if (selectedRooms.length === 0) {
            setError('Please select at least one room');
            return;
        }

        if (!selectedPackage) {
            setError('Please select a package');
            return;
        }

        onNext({ selectedRooms, selectedPackage });
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
            <div className="max-w-6xl mx-auto py-8">
                <button
                    onClick={onBack}
                    className="mb-6 text-gray-600 hover:text-gray-900 flex items-center gap-2"
                >
                    ← Back
                </button>

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Plan Your Interior
                    </h1>
                    <p className="text-gray-600">
                        Select rooms and customize furniture options
                    </p>
                </div>

                {/* Package Selection */}
                <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
                    <h2 className="text-xl font-bold mb-4">Choose Package</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {packages.map((pkg) => (
                            <div
                                key={pkg._id}
                                onClick={() => setSelectedPackage(pkg._id)}
                                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                                    selectedPackage === pkg._id
                                        ? 'border-blue-600 bg-blue-50'
                                        : 'border-gray-300 hover:border-blue-400'
                                } ${pkg.isPopular ? 'ring-2 ring-yellow-400' : ''}`}
                            >
                                {pkg.isPopular && (
                                    <span className="bg-yellow-400 text-xs px-2 py-1 rounded-full mb-2 inline-block">
                                        Popular
                                    </span>
                                )}
                                <h3 className="font-bold text-lg mb-2">{pkg.name}</h3>
                                <p className="text-sm text-gray-600 mb-2">
                                    {pkg.description}
                                </p>
                                <p className="text-sm font-medium text-blue-600">
                                    {pkg.multiplier}x multiplier
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Room Selection */}
                <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
                    <h2 className="text-xl font-bold mb-4">Select Rooms</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {rooms.map((room) => (
                            <div
                                key={room._id}
                                onClick={() => toggleRoom(room)}
                                className={`p-4 border-2 rounded-lg cursor-pointer transition-all text-center ${
                                    selectedRooms.some((r) => r.roomId === room._id)
                                        ? 'border-blue-600 bg-blue-50'
                                        : 'border-gray-300 hover:border-blue-400'
                                }`}
                            >
                                <div className="text-3xl mb-2">{room.icon}</div>
                                <p className="font-medium">{room.name}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Furniture Options for Selected Rooms */}
                {selectedRooms.map((selectedRoom) => {
                    const room = rooms.find((r) => r._id === selectedRoom.roomId);
                    if (!room) return null;

                    return (
                        <div key={room._id} className="bg-white rounded-2xl shadow-xl p-6 mb-6">
                            <h2 className="text-xl font-bold mb-4">{room.name} Options</h2>

                            {/* Furniture */}
                            {room.furnitureOptions && room.furnitureOptions.length > 0 && (
                                <div className="mb-4">
                                    <h3 className="font-medium mb-3">Furniture</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {room.furnitureOptions.map((furniture) => (
                                            <div
                                                key={furniture.id}
                                                onClick={() =>
                                                    toggleFurniture(room._id, furniture.id)
                                                }
                                                className={`p-3 border rounded-lg cursor-pointer transition-all ${
                                                    selectedRoom.furnitureSelections.includes(
                                                        furniture.id
                                                    )
                                                        ? 'border-blue-600 bg-blue-50'
                                                        : 'border-gray-300 hover:border-blue-400'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl">
                                                        {furniture.icon}
                                                    </span>
                                                    <div className="flex-1">
                                                        <p className="font-medium text-sm">
                                                            {furniture.name}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            +{furniture.priceModifier}%
                                                        </p>
                                                    </div>
                                                    {selectedRoom.furnitureSelections.includes(
                                                        furniture.id
                                                    ) && <Check className="w-4 h-4 text-blue-600" />}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Add-ons */}
                            {room.addOnsOptions && room.addOnsOptions.length > 0 && (
                                <div>
                                    <h3 className="font-medium mb-3">Add-ons</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {room.addOnsOptions.map((addOn) => (
                                            <div
                                                key={addOn.id}
                                                onClick={() => toggleAddOn(room._id, addOn.id)}
                                                className={`p-3 border rounded-lg cursor-pointer transition-all ${
                                                    selectedRoom.addOnSelections.includes(addOn.id)
                                                        ? 'border-green-600 bg-green-50'
                                                        : 'border-gray-300 hover:border-green-400'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl">{addOn.icon}</span>
                                                    <div className="flex-1">
                                                        <p className="font-medium text-sm">
                                                            {addOn.name}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            +{addOn.priceModifier}%
                                                        </p>
                                                    </div>
                                                    {selectedRoom.addOnSelections.includes(
                                                        addOn.id
                                                    ) && <Check className="w-4 h-4 text-green-600" />}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <button
                    onClick={handleSubmit}
                    disabled={selectedRooms.length === 0 || !selectedPackage}
                    className="w-full bg-blue-600 text-white py-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                    Continue to Review
                </button>
            </div>
        </div>
    );
};

export default StepPlanner;
