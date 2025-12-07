import React, { useState, useEffect } from 'react';
import { LogOut, ClipboardList } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import customerApi from '../lib/customerApi';
import StepPhone from '../components/steps/StepPhone';
import StepOtp from '../components/steps/StepOtp';
import StepDetails from '../components/steps/StepDetails';
import StepFloorPlan from '../components/steps/StepFloorPlan';
import StepPlanner from '../components/steps/StepPlanner';
import StepReview from '../components/steps/StepReview';
import StepPackages from '../components/steps/StepPackages';
import StepQuote from '../components/steps/StepQuote';
import StepSuccess from '../components/steps/StepSuccess';
import MyBookings from '../components/MyBookings';
import type { Package, Room, SelectedRoom, Quote } from '../../shared/types/customer.types';

const AppStep = {
    PHONE: 1,
    OTP: 2,
    DETAILS: 3,
    FLOOR_PLAN: 4,
    PLANNER: 5,
    REVIEW: 6,
    PACKAGES: 7,
    QUOTE: 8,
    SUCCESS: 9,
} as const;

type AppStepValue = (typeof AppStep)[keyof typeof AppStep];

const CustomerApp: React.FC = () => {
    const { isAuthenticated, isLoading, user, logout } = useAuth();
    const [currentStep, setCurrentStep] = useState<AppStepValue>(AppStep.PHONE);
    const [showMyBookings, setShowMyBookings] = useState(false);
    const [packages, setPackages] = useState<Package[]>([]);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [quote, setQuote] = useState<Quote | null>(null);
    const [plannerData, setPlannerData] = useState({
        floorPlanImage: '',
        carpetArea: 0,
        selectedRooms: [] as SelectedRoom[],
        selectedPackage: '',
    });

    // Auto-transition to authenticated flow when login completes
    useEffect(() => {
        if (isAuthenticated && user && currentStep <= AppStep.DETAILS) {
            // Check if user has completed their profile (has name)
            const hasCompletedProfile = user.name && user.name.trim().length > 0;
            
            // Use timeout to avoid cascading renders
            const timer = setTimeout(() => {
                if (hasCompletedProfile) {
                    // User has profile, skip to floor plan
                    setCurrentStep(AppStep.FLOOR_PLAN);
                } else {
                    // User needs to complete profile
                    setCurrentStep(AppStep.DETAILS);
                }
            }, 0);
            return () => clearTimeout(timer);
        }
    }, [isAuthenticated, user, currentStep]);

    useEffect(() => {
        if (isAuthenticated) {
            const fetchConfigData = async () => {
                try {
                    const [packagesRes, roomsRes] = await Promise.all([
                        customerApi.config.getPackages(),
                        customerApi.config.getRooms(),
                    ]);
                    setPackages(packagesRes.data.packages || []);
                    setRooms(roomsRes.data.rooms || []);
                } catch (error) {
                    console.error('Failed to fetch config data:', error);
                }
            };
            void fetchConfigData();
        }
    }, [isAuthenticated]);

    // Calculate progress percentage
    const getProgress = () => {
        switch (currentStep) {
            case AppStep.PHONE: return 10;
            case AppStep.OTP: return 20;
            case AppStep.DETAILS: return 30;
            case AppStep.FLOOR_PLAN: return 45;
            case AppStep.PLANNER: return 55;
            case AppStep.REVIEW: return 70;
            case AppStep.PACKAGES: return 85;
            case AppStep.QUOTE: return 95;
            case AppStep.SUCCESS: return 100;
            default: return 0;
        }
    };

    // Wide steps have full-width split-screen design
    const wideSteps: AppStepValue[] = [
        AppStep.PHONE,
        AppStep.OTP,
        AppStep.DETAILS,
        AppStep.PLANNER,
        AppStep.REVIEW,
        AppStep.PACKAGES,
        AppStep.QUOTE,
        AppStep.SUCCESS,
    ];
    const isWideStep = wideSteps.includes(currentStep);

    const containerClass = isWideStep || showMyBookings
        ? 'w-full h-screen'
        : 'w-full max-w-md';

    if (isLoading) {
        return (
            <div className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const renderStep = () => {
        if (!isAuthenticated) {
            switch (currentStep) {
                case AppStep.PHONE:
                    return <StepPhone onNext={() => setCurrentStep(AppStep.OTP)} />;
                case AppStep.OTP:
                    return (
                        <StepOtp
                            onNext={() => {
                                // After OTP verification, auth state will update
                                // and useEffect will handle navigation based on profile status
                            }}
                            onBack={() => setCurrentStep(AppStep.PHONE)}
                        />
                    );
                default:
                    return <StepPhone onNext={() => setCurrentStep(AppStep.OTP)} />;
            }
        }

        // User is authenticated - check if profile is complete
        const hasCompletedProfile = user?.name && user.name.trim().length > 0;

        switch (currentStep) {
            case AppStep.DETAILS:
                // Show profile completion form
                return (
                    <StepDetails
                        onNext={() => setCurrentStep(AppStep.FLOOR_PLAN)}
                        onBack={() => {
                            logout();
                            setCurrentStep(AppStep.PHONE);
                        }}
                    />
                );
            case AppStep.FLOOR_PLAN:
                return (
                    <StepFloorPlan
                        onNext={(data) => {
                            setPlannerData({ ...plannerData, ...data });
                            setCurrentStep(AppStep.PLANNER);
                        }}
                        onBack={() => {
                            // If profile not complete, go back to details, else logout
                            if (!hasCompletedProfile) {
                                setCurrentStep(AppStep.DETAILS);
                            } else {
                                // Can't go back if profile is complete - just stay
                            }
                        }}
                    />
                );
            case AppStep.PLANNER:
                return (
                    <StepPlanner
                        onNext={(data) => {
                            setPlannerData({ ...plannerData, ...data });
                            setCurrentStep(AppStep.REVIEW);
                        }}
                        onBack={() => setCurrentStep(AppStep.FLOOR_PLAN)}
                        initialData={{
                            selectedRooms: plannerData.selectedRooms,
                            floorPlanImage: plannerData.floorPlanImage,
                        }}
                    />
                );
            case AppStep.REVIEW:
                return (
                    <StepReview
                        onNext={() => setCurrentStep(AppStep.PACKAGES)}
                        onBack={() => setCurrentStep(AppStep.PLANNER)}
                        data={plannerData}
                        packages={packages}
                        rooms={rooms}
                    />
                );
            case AppStep.PACKAGES:
                return (
                    <StepPackages
                        onNext={(selectedPackage) => {
                            setPlannerData({ ...plannerData, selectedPackage });
                            setCurrentStep(AppStep.QUOTE);
                        }}
                        onBack={() => setCurrentStep(AppStep.REVIEW)}
                        carpetArea={plannerData.carpetArea}
                        selectedRooms={plannerData.selectedRooms}
                    />
                );
            case AppStep.QUOTE:
                return (
                    <StepQuote
                        onNext={(generatedQuote) => {
                            setQuote(generatedQuote);
                            setCurrentStep(AppStep.SUCCESS);
                        }}
                        onBack={() => setCurrentStep(AppStep.REVIEW)}
                        plannerData={plannerData}
                    />
                );
            case AppStep.SUCCESS:
                return quote ? (
                    <StepSuccess 
                        quote={quote} 
                        onReset={() => {
                            setPlannerData({
                                floorPlanImage: '',
                                carpetArea: 0,
                                selectedRooms: [],
                                selectedPackage: '',
                            });
                            setQuote(null);
                            setCurrentStep(AppStep.FLOOR_PLAN);
                        }}
                        onViewBookings={() => setShowMyBookings(true)}
                    />
                ) : null;
            default:
                // Default to floor plan for authenticated users
                return (
                    <StepFloorPlan
                        onNext={(data) => {
                            setPlannerData({ ...plannerData, ...data });
                            setCurrentStep(AppStep.PLANNER);
                        }}
                        onBack={() => setCurrentStep(AppStep.DETAILS)}
                    />
                );
        }
    };

    return (
        <div className="h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center transition-all duration-500">
            <div
                className={`${containerClass} bg-white ${isWideStep ? '' : 'rounded-3xl shadow-2xl'} overflow-hidden ring-1 ring-slate-900/5 flex flex-col transition-all duration-500`}
            >
                {/* Logout button - only show when authenticated */}
                {isAuthenticated && !showMyBookings && (
                    <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
                        <button
                            onClick={() => setShowMyBookings(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 text-sm font-medium border border-indigo-700"
                        >
                            <ClipboardList size={16} />
                            My Enquiries
                        </button>
                        <button
                            onClick={() => {
                                logout();
                                setCurrentStep(AppStep.PHONE);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 text-sm font-medium border border-red-700"
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </div>
                )}

                {/* Progress bar - hidden on Phone, OTP, Details, MyBookings for cleaner look */}
                {!showMyBookings &&
                    currentStep !== AppStep.PHONE &&
                    currentStep !== AppStep.OTP &&
                    currentStep !== AppStep.DETAILS && (
                        <div className="h-1.5 w-full bg-slate-100 flex-shrink-0">
                            <div
                                className="h-full bg-indigo-600 transition-all duration-500 ease-out"
                                style={{ width: `${getProgress()}%` }}
                            />
                        </div>
                    )}

                <div
                    className={`flex-1 ${
                        isWideStep || showMyBookings ? 'overflow-hidden' : 'p-8 sm:p-10 overflow-y-auto'
                    }`}
                >
                    {showMyBookings ? (
                        <MyBookings onBack={() => setShowMyBookings(false)} />
                    ) : (
                        renderStep()
                    )}
                </div>
            </div>
        </div>
    );
};

export default CustomerApp;
