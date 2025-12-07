import React, { useState, useEffect, useRef, useCallback } from 'react';
import customerApi from '../../lib/customerApi';
import { useToast } from '../../../shared/contexts/ToastContext';
import type { Room, SelectedRoom, FurnitureOption, AddOnOption } from '../../../shared/types/customer.types';
import { 
    MessageSquare, Send, Layout, ChevronRight, Map, Home, BedDouble, 
    Armchair, Utensils, Sun, Coffee, DoorOpen, Check, ZoomIn, ZoomOut, 
    Maximize, Sparkles, Loader
} from 'lucide-react';

interface StepPlannerProps {
    onNext: (data: { selectedRooms: SelectedRoom[] }) => void;
    onBack: () => void;
    initialData?: {
        selectedRooms: SelectedRoom[];
        floorPlanImage?: string;
    };
}

interface ChatMessage {
    id: string;
    text: string;
    sender: 'bot' | 'user';
    options?: Array<FurnitureOption | AddOnOption>;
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

// SVG Blueprint Generator
const getRoomBlueprint = (type: string, label: string): string => {
  const stroke = "#475569";
  const fill = "#e2e8f0";
  
  let content = '';

  switch(type.toLowerCase()) {
    case 'hall':
    case 'living room':
    case 'hall/living':
      content = `
        <rect x="50" y="50" width="700" height="500" fill="none" stroke="${stroke}" stroke-width="4" />
        <path d="M100 100 H 300 V 200 H 200 V 400 H 100 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <circle cx="250" cy="300" r="40" fill="#fff" stroke="${stroke}" stroke-width="2"/>
        <rect x="650" y="200" width="20" height="200" fill="#1e293b" />
        <text x="620" y="300" font-family="sans-serif" font-size="14" fill="#64748b" transform="rotate(-90 620,300)">TV UNIT</text>
      `;
      break;
    case 'dining':
    case 'dining area':
      content = `
        <rect x="50" y="50" width="700" height="500" fill="none" stroke="${stroke}" stroke-width="4" />
        <rect x="250" y="200" width="300" height="200" rx="20" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <circle cx="200" cy="250" r="30" fill="#fff" stroke="${stroke}" stroke-width="2"/>
        <circle cx="200" cy="350" r="30" fill="#fff" stroke="${stroke}" stroke-width="2"/>
        <circle cx="600" cy="250" r="30" fill="#fff" stroke="${stroke}" stroke-width="2"/>
        <circle cx="600" cy="350" r="30" fill="#fff" stroke="${stroke}" stroke-width="2"/>
        <circle cx="400" cy="150" r="30" fill="#fff" stroke="${stroke}" stroke-width="2"/>
        <circle cx="400" cy="450" r="30" fill="#fff" stroke="${stroke}" stroke-width="2"/>
      `;
      break;
    case 'kitchen':
      content = `
        <rect x="50" y="50" width="700" height="500" fill="none" stroke="${stroke}" stroke-width="4" />
        <path d="M50 50 H 750 V 150 H 150 V 550 H 50 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <rect x="300" y="70" width="80" height="60" fill="#fff" stroke="${stroke}" stroke-width="2"/>
        <circle cx="320" cy="100" r="12" fill="#cbd5e1" />
        <circle cx="360" cy="100" r="12" fill="#cbd5e1" />
        <rect x="550" y="70" width="100" height="60" rx="5" fill="#fff" stroke="${stroke}" stroke-width="2"/>
      `;
      break;
    case 'bedroom':
    case 'master bedroom':
    case 'bedroom 1':
      content = `
        <rect x="50" y="50" width="700" height="500" fill="none" stroke="${stroke}" stroke-width="4" />
        <rect x="250" y="100" width="300" height="350" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <rect x="270" y="120" width="100" height="50" fill="#fff" stroke="${stroke}" stroke-width="2"/>
        <rect x="430" y="120" width="100" height="50" fill="#fff" stroke="${stroke}" stroke-width="2"/>
        <rect x="50" y="100" width="60" height="400" fill="#cbd5e1" stroke="${stroke}" stroke-width="2"/>
        <text x="90" y="300" font-family="sans-serif" font-size="14" fill="#64748b" transform="rotate(-90 90,300)">WARDROBE</text>
      `;
      break;
    case 'bedroom 2':
    case 'guest bedroom':
      content = `
        <rect x="50" y="50" width="700" height="500" fill="none" stroke="${stroke}" stroke-width="4" />
        <rect x="300" y="100" width="200" height="350" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <rect x="350" y="120" width="100" height="50" fill="#fff" stroke="${stroke}" stroke-width="2"/>
        <rect x="50" y="200" width="100" height="200" fill="#cbd5e1" stroke="${stroke}" stroke-width="2"/>
      `;
      break;
    case 'balcony':
      content = `
        <rect x="50" y="50" width="700" height="400" fill="none" stroke="${stroke}" stroke-width="4" />
        <path d="M50 450 H 750" stroke="${stroke}" stroke-width="8" stroke-dasharray="20,10" />
        <path d="M50 450 V 550 H 750 V 450" fill="none" stroke="${stroke}" stroke-width="2" />
        <circle cx="100" cy="400" r="20" fill="#86efac" stroke="#16a34a" stroke-width="2"/>
        <circle cx="150" cy="420" r="25" fill="#86efac" stroke="#16a34a" stroke-width="2"/>
        <circle cx="700" cy="400" r="20" fill="#86efac" stroke="#16a34a" stroke-width="2"/>
      `;
      break;
    case 'pooja room':
      content = `
        <rect x="50" y="50" width="700" height="500" fill="none" stroke="${stroke}" stroke-width="4" />
        <rect x="300" y="150" width="200" height="300" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <rect x="320" y="170" width="160" height="100" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
        <circle cx="400" cy="220" r="15" fill="#fbbf24" />
        <path d="M400 360 L 450 400 L 350 400 Z" fill="#fcd34d" stroke="#f59e0b" stroke-width="2"/>
      `;
      break;
    case 'portico':
    case 'entrance':
      content = `
        <rect x="100" y="50" width="600" height="500" fill="none" stroke="${stroke}" stroke-width="4" />
        <line x1="200" y1="500" x2="600" y2="500" stroke="${stroke}" stroke-width="4" />
        <line x1="200" y1="450" x2="600" y2="450" stroke="${stroke}" stroke-width="4" />
        <path d="M350 50 V 100" stroke="${stroke}" stroke-width="4" />
        <path d="M450 50 V 100" stroke="${stroke}" stroke-width="4" />
        <text x="400" y="250" font-family="sans-serif" font-size="24" fill="#94a3b8" text-anchor="middle">ENTRANCE</text>
      `;
      break;
    default:
      content = `
        <rect x="50" y="50" width="700" height="500" fill="none" stroke="${stroke}" stroke-width="4" />
        <text x="400" y="300" font-family="sans-serif" font-size="24" fill="#94a3b8" text-anchor="middle">${label.toUpperCase()}</text>
      `;
  }

  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#f8fafc"/>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f1f5f9" stroke-width="2"/>
      </pattern>
      <rect width="800" height="600" fill="url(#grid)" />
      ${content}
    </svg>
  `;
  
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString.trim())}`;
};

// Get room icon based on type
const getRoomIcon = (type: string): React.ReactNode => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes('hall') || lowerType.includes('living')) return <Armchair size={18} />;
    if (lowerType.includes('dining')) return <Coffee size={18} />;
    if (lowerType.includes('kitchen')) return <Utensils size={18} />;
    if (lowerType.includes('bedroom') || lowerType.includes('bed')) return <BedDouble size={18} />;
    if (lowerType.includes('balcony')) return <Sun size={18} />;
    if (lowerType.includes('pooja')) return <Sparkles size={18} />;
    if (lowerType.includes('portico') || lowerType.includes('entrance')) return <DoorOpen size={18} />;
    return <Home size={18} />;
};

const FALLBACK_PLAN_IMAGE = 'https://plus.unsplash.com/premium_photo-1680101082993-3f5b6b1f7f2d?q=80&w=2000&auto=format&fit=crop';

const StepPlanner: React.FC<StepPlannerProps> = ({ onNext, onBack, initialData }) => {
    const { warning: showWarning } = useToast();
    const [rooms, setRooms] = useState<Room[]>([]);
    const [selectedRooms, setSelectedRooms] = useState<SelectedRoom[]>(
        initialData?.selectedRooms || []
    );
    const [isLoading, setIsLoading] = useState(true);
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);

    // Chat & UI State
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputMessage, setInputMessage] = useState('');
    const [activeRoomDisplay, setActiveRoomDisplay] = useState<RoomDisplay | null>(null);
    const [roomDisplays, setRoomDisplays] = useState<RoomDisplay[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Zoom & Pan State
    const [transform, setTransform] = useState({ scale: 0.85, x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStart = useRef({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    const fetchData = useCallback(async () => {
        try {
            const roomsRes = await customerApi.config.getRooms();
            const fetchedRooms = roomsRes.data.rooms || [];

            setRooms(fetchedRooms);

            // Use uploaded floor plan image if available, otherwise fallback
            const floorPlanImageUrl = initialData?.floorPlanImage || FALLBACK_PLAN_IMAGE;
            console.log('Floor Plan Image URL:', floorPlanImageUrl);
            console.log('Has uploaded image:', !!initialData?.floorPlanImage);

            // Create room displays with blueprints
            const displays: RoomDisplay[] = [
                {
                    id: 'main',
                    label: 'Full Floor Plan',
                    image: floorPlanImageUrl,
                    icon: <Map size={18} />,
                },
                ...fetchedRooms.map((room: Room) => ({
                    id: room._id,
                    label: room.name,
                    image: getRoomBlueprint(room.type, room.name),
                    icon: getRoomIcon(room.type),
                    data: room
                }))
            ];

            console.log('Room Displays created:', displays.length);
            setRoomDisplays(displays);
            setActiveRoomDisplay(displays[0]);

            // Advanced initial greeting with context
            const greeting: ChatMessage = {
                id: '1',
                text: initialData?.selectedRooms?.length 
                    ? `Welcome back! 👋 I see you've already chosen ${initialData.selectedRooms.length} room(s). Let's continue customizing your interior design! Feel free to ask me anything.`
                    : `Hi! 👋 I'm your **AI Interior Design Assistant**. I'm here to help you create your dream home!\n\n🎯 **Here's how we'll work together:**\n1. Select rooms you want to design\n2. Customize furniture & add-ons for each room\n3. Review your selections\n4. Choose a package that fits your budget\n5. Get an instant cost estimate\n\n💡 **Pro tip:** Click on a room from the sidebar to start designing. I can answer questions about design recommendations, explain options, and help you visualize your space. Just ask!\n\nLet's start by selecting the rooms you want to design!`,
                sender: 'bot',
                timestamp: new Date()
            };
            setMessages([greeting]);

        } catch (err) {
            console.error('Failed to fetch data:', err);
            // Don't set error state - component still works with empty arrays
        } finally {
            setIsLoading(false);
        }
    }, [initialData]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        setTransform({ scale: 0.85, x: 0, y: 0 });
        setImageError(false);
        // For SVG data URIs (room blueprints), don't show loading since they load instantly
        const isSvgDataUri = activeRoomDisplay?.image?.startsWith('data:image/svg');
        setImageLoading(!isSvgDataUri);
    }, [activeRoomDisplay]);

    const handleRoomChange = (display: RoomDisplay) => {
        setActiveRoomDisplay(display);
        
        if (display.data) {
            const allOptions = [
                ...(display.data.furnitureOptions || []),
                ...(display.data.addOnsOptions || [])
            ];

            const newMsg: ChatMessage = {
                id: Date.now().toString(),
                text: `Great! Let's customize the ${display.label}. Select the furniture and add-ons you'd like:`,
                sender: 'bot',
                options: allOptions,
                roomId: display.id,
                timestamp: new Date()
            };
            
            setMessages(prev => [...prev, newMsg]);
        } else {
            const newMsg: ChatMessage = {
                id: Date.now().toString(),
                text: `This is your full floor plan overview. Select specific rooms from the left panel to customize them.`,
                sender: 'bot',
                timestamp: new Date()
            };
            
            setMessages(prev => [...prev, newMsg]);
        }
    };

    const toggleRoomSelection = (roomId: string, roomName: string) => {
        const existingIndex = selectedRooms.findIndex((r) => r.roomId === roomId);

        if (existingIndex >= 0) {
            setSelectedRooms(selectedRooms.filter((r) => r.roomId !== roomId));
            
            const msg: ChatMessage = {
                id: Date.now().toString(),
                text: `Removed ${roomName} from your plan.`,
                sender: 'bot',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, msg]);
        } else {
            setSelectedRooms([
                ...selectedRooms,
                {
                    roomId: roomId,
                    roomName: roomName,
                    furnitureSelections: [],
                    addOnSelections: [],
                },
            ]);

            const msg: ChatMessage = {
                id: Date.now().toString(),
                text: `Added ${roomName} to your plan! Tap on it to customize furniture options.`,
                sender: 'bot',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, msg]);
        }
    };

    const handleOptionToggle = (option: FurnitureOption | AddOnOption, contextRoomId?: string) => {
        const roomId = contextRoomId || activeRoomDisplay?.id;
        if (!roomId) return;

        const roomIndex = selectedRooms.findIndex(r => r.roomId === roomId);
        if (roomIndex === -1) {
            // Room not selected yet, add it first
            const room = rooms.find(r => r._id === roomId);
            if (!room) return;

            toggleRoomSelection(roomId, room.name);
        }

        setSelectedRooms(prev => prev.map(room => {
            if (room.roomId === roomId) {
                const isFurniture = 'priceModifier' in option;
                const targetArray = isFurniture ? 'furnitureSelections' : 'addOnSelections';
                const hasItem = room[targetArray].includes(option.id);

                return {
                    ...room,
                    [targetArray]: hasItem
                        ? room[targetArray].filter((id) => id !== option.id)
                        : [...room[targetArray], option.id]
                };
            }
            return room;
        }));
    };

    const isOptionSelected = (option: FurnitureOption | AddOnOption, roomId?: string): boolean => {
        const targetRoomId = roomId || activeRoomDisplay?.id;
        if (!targetRoomId) return false;

        const room = selectedRooms.find(r => r.roomId === targetRoomId);
        if (!room) return false;

        return room.furnitureSelections.includes(option.id) || 
               room.addOnSelections.includes(option.id);
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputMessage.trim()) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            text: inputMessage,
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInputMessage('');
        simulateAIResponse(inputMessage);
    };

    const simulateAIResponse = (query: string) => {
        const lowerQuery = query.toLowerCase();

        setTimeout(() => {
            let responseText = '';
            let responseOptions: Array<FurnitureOption | AddOnOption> = [];
            
            // Advanced contextual AI responses
            if (lowerQuery.includes('package') || lowerQuery.includes('cost') || lowerQuery.includes('price') || lowerQuery.includes('budget')) {
                if (packages.length > 0) {
                    const packageNames = packages.map(p => `${p.name} (${p.multiplier}x cost)`).join(', ');
                    responseText = selectedPackage 
                        ? `You've selected the ${packages.find(p => p._id === selectedPackage)?.name} package. ${lowerQuery.includes('change') ? 'You can select a different one from the packages section above.' : 'Great choice! It offers excellent value. Would you like to explore room customization options?'}`
                        : `We have ${packages.length} premium packages to choose from: ${packageNames}. Each package multiplies the base cost differently. Which budget range works best for you?`;
                } else {
                    responseText = 'Let me fetch the available packages for you...';
                }
            } else if (lowerQuery.includes('room') || lowerQuery.includes('bedroom') || lowerQuery.includes('kitchen') || lowerQuery.includes('hall') || lowerQuery.includes('bathroom')) {
                const selectedRoomCount = selectedRooms.length;
                if (selectedRoomCount > 0) {
                    const roomNames = selectedRooms.map(r => r.roomName).join(', ');
                    responseText = `Perfect! You've selected ${selectedRoomCount} room${selectedRoomCount > 1 ? 's' : ''}: ${roomNames}. ${lowerQuery.includes('add') || lowerQuery.includes('more') ? 'Click on any room from the left sidebar to customize it further with furniture and add-ons!' : 'Would you like to customize the furniture and add-ons for these rooms?'}`;
                } else {
                    responseText = `You haven't selected any rooms yet. Click on the rooms in the left sidebar to start designing! Each room has unique furniture options and add-ons. Which room would you like to start with - bedroom, kitchen, or living hall?`;
                }
            } else if (lowerQuery.includes('furniture') || lowerQuery.includes('sofa') || lowerQuery.includes('bed') || lowerQuery.includes('table') || lowerQuery.includes('chair')) {
                if (activeRoomDisplay && activeRoomDisplay.data) {
                    const furnitureCount = activeRoomDisplay.data.furnitureOptions?.length || 0;
                    responseText = `The ${activeRoomDisplay.label} has ${furnitureCount} furniture options available. Click on the options below to add them to your design!`;
                    responseOptions = activeRoomDisplay.data.furnitureOptions || [];
                } else {
                    responseText = 'Select a specific room from the sidebar to see its furniture options. Each room has carefully curated furniture pieces!';
                }
            } else if (lowerQuery.includes('addon') || lowerQuery.includes('add-on') || lowerQuery.includes('extra') || lowerQuery.includes('additional')) {
                if (activeRoomDisplay && activeRoomDisplay.data) {
                    const addOnCount = activeRoomDisplay.data.addOnsOptions?.length || 0;
                    responseText = `Great thinking! The ${activeRoomDisplay.label} has ${addOnCount} premium add-ons. These extras can really elevate your space!`;
                    responseOptions = activeRoomDisplay.data.addOnsOptions || [];
                } else {
                    responseText = 'Add-ons are special extras that enhance your rooms. Select a room first to see what premium add-ons are available!';
                }
            } else if (lowerQuery.includes('help') || lowerQuery.includes('how') || lowerQuery.includes('start') || lowerQuery.includes('guide')) {
                const step = !selectedPackage ? 'select a package' : selectedRooms.length === 0 ? 'choose rooms' : 'customize furniture';
                responseText = `Here's your personalized guide:\n\n1️⃣ ${!selectedPackage ? '**Select a Package** (Current Step)' : '✅ Package Selected'} - Choose your budget tier\n2️⃣ ${selectedRooms.length === 0 ? '**Choose Rooms** (Current Step)' : `✅ ${selectedRooms.length} Room(s) Selected`} - Pick rooms to design\n3️⃣ ${selectedRooms.length > 0 ? '**Customize Furniture** (Current Step)' : 'Customize Furniture'} - Add furniture & add-ons\n4️⃣ Review & Get Quote\n\nYou're currently on: ${step}. ${!selectedPackage ? 'Start by selecting a package above!' : selectedRooms.length === 0 ? 'Click rooms from the sidebar!' : 'Click on rooms to add furniture!'}`;
            } else if (lowerQuery.includes('recommendation') || lowerQuery.includes('suggest') || lowerQuery.includes('what should')) {
                const suggestions = [];
                if (!selectedPackage) suggestions.push('Start with a Premium or Luxury package for the best value');
                if (selectedRooms.length === 0) suggestions.push('I recommend starting with the living hall and master bedroom');
                if (selectedRooms.length > 0 && selectedRooms.some(r => r.furnitureSelections.length === 0)) {
                    suggestions.push('Add at least 2-3 furniture pieces to each selected room');
                }
                responseText = suggestions.length > 0 
                    ? `💡 **Smart Recommendations:**\n\n${suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nThese choices will give you a well-balanced, beautiful home interior!`
                    : 'You\'re doing great! Your selections look balanced. Consider adding some premium add-ons to make your space even more special!';
            } else if (lowerQuery.includes('change') || lowerQuery.includes('remove') || lowerQuery.includes('delete')) {
                responseText = 'To make changes:\n• **Packages**: Click on a different package card above\n• **Rooms**: Click the selected room again to remove it\n• **Furniture/Add-ons**: Click the green-highlighted items to deselect them\n\nWhat would you like to modify?';
            } else if (lowerQuery.includes('visualize') || lowerQuery.includes('see') || lowerQuery.includes('show') || lowerQuery.includes('floor plan')) {
                responseText = 'The floor plan visualization is in the center! Use:\n• **Mouse Wheel**: Zoom in/out\n• **Click & Drag**: Pan around\n• **Zoom Buttons**: Quick zoom controls (bottom right)\n• **Room Tabs**: Switch between full floor plan and individual room blueprints\n\nClick on different rooms from the sidebar to see their architectural blueprints!';
            } else if (lowerQuery.includes('thank') || lowerQuery.includes('thanks')) {
                responseText = 'You\'re very welcome! 😊 I\'m here to make your interior design journey smooth and enjoyable. Feel free to ask me anything else!';
            } else {
                // Contextual fallback based on current state
                if (!selectedPackage) {
                    responseText = 'I understand! Let me help you choose the perfect package. We have options ranging from basic to luxury. What\'s your preferred budget range?';
                } else if (selectedRooms.length === 0) {
                    responseText = 'Good question! Now that you\'ve selected a package, let\'s pick the rooms you want to design. Which rooms are your priority - bedrooms, kitchen, or living spaces?';
                } else {
                    responseText = `Great! You've selected ${selectedRooms.length} room(s). Click on any room from the sidebar to customize its furniture and add-ons. I can also help you with recommendations, budget questions, or visualizing your floor plan!`;
                }
            }

            const botMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                text: responseText,
                sender: 'bot',
                options: responseOptions.length > 0 ? responseOptions : undefined,
                roomId: activeRoomDisplay?.id,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, botMsg]);
        }, 600);
    };

    const handleSubmit = () => {
        if (selectedRooms.length === 0) {
            // Show toast warning instead of alert
            showWarning('Please select at least one room before continuing.');
            return;
        }

        onNext({ selectedRooms });
    };

    // Zoom/Pan Handlers
    const handleWheel = (e: React.WheelEvent) => {
        const scaleAmount = -e.deltaY * 0.001;
        const newScale = Math.min(Math.max(0.2, transform.scale + scaleAmount), 4);
        setTransform(prev => ({ ...prev, scale: newScale }));
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(true);
        dragStart.current = { x: e.clientX - transform.x, y: e.clientY - transform.y };
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        const newX = e.clientX - dragStart.current.x;
        const newY = e.clientY - dragStart.current.y;
        setTransform(prev => ({ ...prev, x: newX, y: newY }));
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleZoomIn = () => {
        setTransform(prev => ({ ...prev, scale: Math.min(prev.scale + 0.2, 4) }));
    };

    const handleZoomOut = () => {
        setTransform(prev => ({ ...prev, scale: Math.max(prev.scale - 0.2, 0.2) }));
    };

    const handleReset = () => {
        setTransform({ scale: 0.85, x: 0, y: 0 });
    };

    if (isLoading) {
        return (
            <div className="h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <Loader className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
                    <p className="text-slate-600">Loading your interior planning tools...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col md:flex-row h-screen max-h-screen bg-slate-50 overflow-hidden">
            
            {/* LEFT SIDEBAR: Room Selector */}
            <div className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col flex-shrink-0 overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                    <button
                        onClick={onBack}
                        className="mb-3 text-slate-600 hover:text-slate-900 flex items-center gap-2 text-sm font-medium"
                    >
                        ← Back
                    </button>
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <Layout size={18} className="text-indigo-600" />
                        Floor Plan Sections
                    </h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
                    {roomDisplays.map((display) => {
                        const count = selectedRooms.find(r => r.roomId === display.id);
                        const selectionCount = count 
                            ? count.furnitureSelections.length + count.addOnSelections.length 
                            : 0;

                        return (
                            <button
                                key={display.id}
                                onClick={() => handleRoomChange(display)}
                                className={`
                                    w-full flex items-center gap-3 p-2 rounded-lg transition-all duration-200 border text-left group
                                    ${activeRoomDisplay?.id === display.id 
                                        ? 'bg-indigo-50 border-indigo-200 shadow-sm ring-1 ring-indigo-100' 
                                        : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'}
                                `}
                            >
                                <div className={`
                                    relative w-12 h-12 rounded-md overflow-hidden flex-shrink-0 border 
                                    ${activeRoomDisplay?.id === display.id ? 'border-indigo-200' : 'border-slate-100'}
                                `}>
                                    <img 
                                        src={display.image} 
                                        alt={display.label} 
                                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                                    />
                                    
                                    {selectionCount > 0 && (
                                        <div className="absolute bottom-0 right-0 bg-green-500 text-white text-[10px] font-bold px-1 py-0.5 rounded-tl-md">
                                            {selectionCount}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-medium truncate ${activeRoomDisplay?.id === display.id ? 'text-indigo-700' : 'text-slate-700'}`}>
                                        {display.label}
                                    </p>
                                    <div className="flex items-center gap-1">
                                        {selectionCount > 0 ? (
                                            <span className="text-xs text-green-600 flex items-center">
                                                <Check size={10} className="mr-1"/> {selectionCount} items
                                            </span>
                                        ) : (
                                            <span className="text-xs text-slate-400">
                                                {display.id === 'main' ? 'Full Plan' : 'Tap to design'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {activeRoomDisplay?.id === display.id && <ChevronRight size={16} className="text-indigo-500" />}
                            </button>
                        );
                    })}
                </div>

                {/* Summary and Continue Button */}
                <div className="p-4 border-t border-slate-200 space-y-3">
                    <div className="bg-slate-50 rounded-lg p-3">
                        <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Selection Summary</h4>
                        <p className="text-sm text-slate-700">
                            <span className="font-semibold text-indigo-600">{selectedRooms.length}</span> rooms selected
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            {selectedRooms.reduce((acc, r) => acc + r.furnitureSelections.length + r.addOnSelections.length, 0)} total items
                        </p>
                    </div>
                </div>
                
                <div className="p-4 border-t border-slate-200">
                    <button
                        onClick={handleSubmit}
                        disabled={selectedRooms.length === 0}
                        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors text-sm shadow-md"
                    >
                        Continue to Review
                    </button>
                </div>
            </div>

            {/* CENTER: Image Visualizer */}
            <div className="flex-1 bg-slate-100 flex flex-col relative overflow-hidden">
                <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-sm text-slate-800 px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 shadow-sm border border-slate-200 pointer-events-none">
                    {activeRoomDisplay?.icon}
                    {activeRoomDisplay?.label}
                </div>
                
                <div 
                    ref={containerRef}
                    className={`flex-1 w-full h-full overflow-hidden relative ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                    onWheel={handleWheel}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                >
                    <div 
                        style={{ 
                            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
                            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                            transformOrigin: 'center'
                        }}
                        className="w-full h-full flex items-center justify-center p-8"
                    >
                        {imageLoading && !imageError && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-10">
                                <div className="text-center">
                                    <Loader className="w-10 h-10 animate-spin text-indigo-600 mx-auto mb-2" />
                                    <p className="text-sm text-slate-600">Loading floor plan...</p>
                                </div>
                            </div>
                        )}
                        {imageError ? (
                            <div className="bg-white rounded-lg shadow-2xl p-8 text-center max-w-md">
                                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Map size={32} className="text-slate-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-800 mb-2">Floor Plan Preview</h3>
                                <p className="text-sm text-slate-600 mb-4">
                                    {activeRoomDisplay?.id === 'main' 
                                        ? 'Upload a floor plan in the previous step to see your custom layout here.'
                                        : `Viewing ${activeRoomDisplay?.label || 'room'} blueprint`}
                                </p>
                                <button
                                    onClick={() => {
                                        setImageError(false);
                                        setImageLoading(true);
                                    }}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors"
                                >
                                    Retry
                                </button>
                            </div>
                        ) : (
                            <img 
                                src={activeRoomDisplay?.image || FALLBACK_PLAN_IMAGE} 
                                alt={activeRoomDisplay?.label || 'Floor Plan'}
                                className="max-w-full max-h-full object-contain shadow-2xl rounded-lg bg-white"
                                draggable={false}
                                onLoad={() => setImageLoading(false)}
                                onError={() => {
                                    console.error('Failed to load image:', activeRoomDisplay?.image);
                                    setImageError(true);
                                    setImageLoading(false);
                                }}
                            />
                        )}
                    </div>
                </div>

                {/* Zoom Controls */}
                <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-10">
                    <button 
                        onClick={handleZoomIn} 
                        className="w-10 h-10 p-0 rounded-full shadow-lg flex items-center justify-center bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 transition-colors"
                    >
                        <ZoomIn size={20} />
                    </button>
                    <button 
                        onClick={handleZoomOut} 
                        className="w-10 h-10 p-0 rounded-full shadow-lg flex items-center justify-center bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 transition-colors"
                    >
                        <ZoomOut size={20} />
                    </button>
                    <button 
                        onClick={handleReset} 
                        className="w-10 h-10 p-0 rounded-full shadow-lg flex items-center justify-center bg-slate-800 text-white hover:bg-slate-900 transition-colors"
                    >
                        <Maximize size={18} />
                    </button>
                </div>
            </div>

            {/* RIGHT SIDEBAR: AI Chatbot */}
            <div className="w-full md:w-80 bg-white border-l border-slate-200 flex flex-col flex-shrink-0 h-[40vh] md:h-auto z-20 shadow-xl md:shadow-none">
                <div className="p-4 border-b border-slate-100 bg-indigo-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                            <MessageSquare size={16} />
                        </div>
                        <div>
                            <h3 className="font-semibold text-slate-800 text-sm">AI Design Assistant</h3>
                            <p className="text-xs text-slate-500 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Online
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30 scrollbar-thin">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                            <div className={`
                                max-w-[85%] px-4 py-3 rounded-2xl text-sm shadow-sm whitespace-pre-line
                                ${msg.sender === 'user' 
                                    ? 'bg-indigo-600 text-white rounded-br-none' 
                                    : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'}
                            `}>
                                {msg.text}
                            </div>
                            
                            {/* Options Pills */}
                            {msg.sender === 'bot' && msg.options && msg.options.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2 max-w-[90%]">
                                    {msg.options.map(opt => {
                                        const selected = isOptionSelected(opt, msg.roomId);
                                        return (
                                            <button
                                                key={opt.id}
                                                onClick={() => handleOptionToggle(opt, msg.roomId)}
                                                className={`
                                                    px-3 py-1.5 text-xs font-medium rounded-full border transition-all shadow-sm flex items-center gap-1
                                                    ${selected 
                                                        ? 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700' 
                                                        : 'bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50'}
                                                `}
                                            >
                                                {selected && <Check size={12} />}
                                                {opt.icon && <span>{opt.icon}</span>}
                                                {opt.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                    
                    {/* Quick Action Suggestions */}
                    {messages.length <= 2 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                            <button
                                onClick={() => {
                                    setInputMessage('What packages do you recommend?');
                                    handleSendMessage({ preventDefault: () => {} } as React.FormEvent);
                                }}
                                className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium border border-indigo-200 hover:bg-indigo-100 transition-colors"
                            >
                                💼 Recommend packages
                            </button>
                            <button
                                onClick={() => {
                                    setInputMessage('How does the pricing work?');
                                    handleSendMessage({ preventDefault: () => {} } as React.FormEvent);
                                }}
                                className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium border border-indigo-200 hover:bg-indigo-100 transition-colors"
                            >
                                💰 Pricing info
                            </button>
                            <button
                                onClick={() => {
                                    setInputMessage('Guide me through the process');
                                    handleSendMessage({ preventDefault: () => {} } as React.FormEvent);
                                }}
                                className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium border border-indigo-200 hover:bg-indigo-100 transition-colors"
                            >
                                🎯 Show guide
                            </button>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 bg-white">
                    <div className="relative flex items-center gap-2">
                        <input
                            type="text"
                            placeholder="Ask me anything about your interior..."
                            className="flex-1 bg-slate-100 border-0 rounded-full px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                        />
                        <button 
                            type="submit"
                            disabled={!inputMessage.trim()}
                            className="p-2.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md shadow-indigo-500/20"
                        >
                            <Send size={16} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StepPlanner;
