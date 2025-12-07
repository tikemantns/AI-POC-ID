import React, { useState, useEffect } from 'react';
import { RotateCcw, Check, AlertCircle, ArrowRight, Loader, ArrowLeft } from 'lucide-react';
import customerApi from '../../lib/customerApi';
import type { SelectedRoom, Room, Package } from '../../../shared/types/customer.types';

interface StepReviewProps {
    onNext: () => void;
    onBack: () => void;
    data: {
        selectedRooms: SelectedRoom[];
        carpetArea?: number;
        floorPlanImage?: string;
    };
    packages: Package[];
    rooms: Room[];
}

// Estimated area per room for display
const ESTIMATED_AREAS: Record<string, number> = {
    'hall': 250,
    'dining': 150,
    'kitchen': 100,
    'bed1': 180,
    'bed2': 140,
    'balcony': 60,
    'pooja': 40,
    'portico': 80,
};

const ROOM_LABELS: Record<string, string> = {
    'hall': 'Living Room',
    'dining': 'Dining Area',
    'kitchen': 'Kitchen',
    'bed1': 'Master Bedroom',
    'bed2': 'Guest Bedroom',
    'balcony': 'Balcony',
    'pooja': 'Pooja Room',
    'portico': 'Portico',
};

const StepReview: React.FC<StepReviewProps> = ({ onNext, onBack, data, packages, rooms: propRooms }) => {
    const [rooms, setRooms] = useState<Room[]>(propRooms || []);
    const [confirmedRooms, setConfirmedRooms] = useState<Record<string, boolean>>({});
    const [isLoading, setIsLoading] = useState(propRooms.length === 0);

    const selectedRooms = data.selectedRooms || [];

    useEffect(() => {
        const fetchRooms = async () => {
            if (propRooms.length > 0) {
                setRooms(propRooms);
                setIsLoading(false);
                return;
            }
            try {
                const response = await customerApi.config.getRooms();
                setRooms(response.data.rooms || []);
            } catch (error) {
                console.error('Failed to fetch rooms:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchRooms();
    }, [propRooms]);

    const handleConfirmRoom = (roomId: string) => {
        setConfirmedRooms(prev => ({ ...prev, [roomId]: true }));
    };

    const handleConfirmAll = () => {
        const allConfirmed: Record<string, boolean> = {};
        selectedRooms.forEach(room => {
            const hasSelections = room.furnitureSelections.length > 0 || room.addOnSelections.length > 0;
            if (hasSelections) {
                allConfirmed[room.roomId] = true;
            }
        });
        setConfirmedRooms(prev => ({ ...prev, ...allConfirmed }));
    };

    const getRoomLabel = (roomId: string, roomName: string): string => {
        // Try to find in ROOM_LABELS first
        for (const [key, label] of Object.entries(ROOM_LABELS)) {
            if (roomId.toLowerCase().includes(key) || roomName.toLowerCase().includes(key)) {
                return label;
            }
        }
        return roomName;
    };

    const getRoomArea = (roomId: string, roomName: string): number => {
        // Try to find matching area
        for (const [key, area] of Object.entries(ESTIMATED_AREAS)) {
            if (roomId.toLowerCase().includes(key) || roomName.toLowerCase().includes(key)) {
                return area;
            }
        }
        return 150; // Default area
    };

    const getSelectionItems = (selectedRoom: SelectedRoom): string[] => {
        const room = rooms.find(r => r._id === selectedRoom.roomId);
        if (!room) {
            // Return IDs if room not found
            return [...selectedRoom.furnitureSelections, ...selectedRoom.addOnSelections];
        }

        const items: string[] = [];
        
        // Map furniture IDs to names
        selectedRoom.furnitureSelections.forEach(id => {
            const furniture = room.furnitureOptions?.find(f => f.id === id);
            items.push(furniture?.name || id);
        });

        // Map add-on IDs to names
        selectedRoom.addOnSelections.forEach(id => {
            const addOn = room.addOnsOptions?.find(a => a.id === id);
            items.push(addOn?.name || id);
        });

        return items;
    };

    const isAllConfirmed = selectedRooms.every(room => {
        const hasSelections = room.furnitureSelections.length > 0 || room.addOnSelections.length > 0;
        return !hasSelections || confirmedRooms[room.roomId];
    });

    const calculateTotalArea = () => {
        return selectedRooms.reduce((acc, room) => {
            const hasSelections = room.furnitureSelections.length > 0 || room.addOnSelections.length > 0;
            if (hasSelections) {
                return acc + getRoomArea(room.roomId, room.roomName);
            }
            return acc;
        }, 0);
    };

    if (isLoading) {
        return (
            <div className="h-full flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <Loader className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
                    <p className="text-slate-600">Loading your selections...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-slate-50">
            {/* Header */}
            <div className="p-6 bg-white border-b border-slate-200 shadow-sm">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Design Summary</h2>
                        <p className="text-slate-500 mt-1">
                            Review your selections and confirm the estimation area for each room.
                        </p>
                    </div>
                </div>
            </div>

            {/* Table Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-5xl mx-auto space-y-6">
                    <div className="bg-white rounded-2xl shadow border border-slate-200 overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold">
                                    <th className="px-6 py-4">Room</th>
                                    <th className="px-6 py-4">Selected Elements</th>
                                    <th className="px-6 py-4 text-right">Est. Area (Sq Ft)</th>
                                    <th className="px-6 py-4 text-center">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {selectedRooms.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                                            <p className="font-medium">No rooms selected</p>
                                            <p className="text-sm mt-1">Go back to select rooms and their elements.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    selectedRooms.map((selectedRoom) => {
                                        const items = getSelectionItems(selectedRoom);
                                        const hasItems = items.length > 0;
                                        const area = hasItems ? getRoomArea(selectedRoom.roomId, selectedRoom.roomName) : 0;
                                        const isConfirmed = confirmedRooms[selectedRoom.roomId];
                                        const label = getRoomLabel(selectedRoom.roomId, selectedRoom.roomName);

                                        return (
                                            <tr
                                                key={selectedRoom.roomId}
                                                className={`group transition-colors ${
                                                    hasItems ? 'hover:bg-slate-50' : 'opacity-60 bg-slate-50/50'
                                                }`}
                                            >
                                                <td className="px-6 py-4">
                                                    <span className="font-medium text-slate-900">{label}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {hasItems ? (
                                                        <div className="flex flex-wrap gap-2">
                                                            {items.map((item, idx) => (
                                                                <span
                                                                    key={idx}
                                                                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100"
                                                                >
                                                                    {item}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400 text-sm italic">
                                                            No changes selected
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right font-mono text-slate-600">
                                                    {area > 0 ? area : '-'}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    {hasItems ? (
                                                        isConfirmed ? (
                                                            <span className="inline-flex items-center text-green-600 text-xs font-bold bg-green-50 px-2 py-1 rounded-full border border-green-100">
                                                                <Check size={12} className="mr-1" /> Confirmed
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center text-amber-600 text-xs font-bold bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
                                                                <AlertCircle size={12} className="mr-1" /> Pending
                                                            </span>
                                                        )
                                                    ) : (
                                                        <span className="text-slate-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right space-x-2">
                                                    <button
                                                        onClick={onBack}
                                                        className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                                                    >
                                                        <RotateCcw size={14} className="mr-1" /> Redo
                                                    </button>
                                                    {hasItems && !isConfirmed && (
                                                        <button
                                                            onClick={() => handleConfirmRoom(selectedRoom.roomId)}
                                                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                                                        >
                                                            Confirm
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                            {selectedRooms.length > 0 && (
                                <tfoot className="bg-slate-50 border-t border-slate-200">
                                    <tr>
                                        <td className="px-6 py-4 font-bold text-slate-900">
                                            Total Estimated Area
                                        </td>
                                        <td colSpan={2} className="px-6 py-4 text-right font-bold font-mono text-indigo-700 text-lg">
                                            {calculateTotalArea()} sq ft
                                        </td>
                                        <td colSpan={2}></td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="p-6 bg-white border-t border-slate-200">
                <div className="max-w-5xl mx-auto flex justify-between items-center">
                    {/* Left side - Status message */}
                    <div className="flex items-center gap-3">
                        {!isAllConfirmed && calculateTotalArea() > 0 && (
                            <span className="text-sm text-amber-600 flex items-center">
                                <AlertCircle size={16} className="mr-1" /> Please confirm all active rooms to proceed
                            </span>
                        )}
                    </div>
                    
                    {/* Right side - Actions */}
                    <div className="flex items-center gap-3">
                        {!isAllConfirmed && calculateTotalArea() > 0 && (
                            <button
                                onClick={handleConfirmAll}
                                className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                            >
                                <Check size={16} /> Confirm All
                            </button>
                        )}
                        <button
                            onClick={onNext}
                            disabled={!isAllConfirmed && calculateTotalArea() > 0}
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-lg shadow-indigo-500/25"
                        >
                            Proceed to Pricing Packages <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StepReview;
