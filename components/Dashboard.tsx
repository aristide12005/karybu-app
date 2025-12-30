import React from 'react';
import { supabase } from '../lib/supabaseClient';
import { User, Property, VisitRequest, RequestStatus } from '../types';
import { useToast } from './ui/Toast';
import { CurrencyCode } from '../services/currencyService';
import { LandlordDashboard } from './dashboard/LandlordDashboard';
import { TenantDashboard } from './dashboard/TenantDashboard';

interface DashboardProps {
    user: User;
    properties: Property[];
    requests: VisitRequest[];
    currency: CurrencyCode;
    onStatusUpdate: (id: string, status: RequestStatus) => void;
    onCancelRequest: (id: string) => void;
    onDeleteProperty: (id: string) => void;
    onAddProperty: () => void;
    onEditProperty: (property: Property) => void;
    onViewProperty: (property: Property) => void;
    onViewHappyClients: () => void;
    onGoHome: () => void;
    onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
    user,
    properties,
    requests,
    currency,
    onStatusUpdate,
    onCancelRequest,
    onDeleteProperty,
    onAddProperty,
    onEditProperty,
    onViewProperty,
    onViewHappyClients,
    onGoHome,
    onLogout
}) => {
    const { showToast } = useToast();

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            showToast('Error logging out: ' + error.message, 'error');
        } else {
            showToast('Logged out successfully', 'success');
            onLogout();
        }
    };

    if (user.role === 'LANDLORD') {
        return (
            <LandlordDashboard
                user={user}
                properties={properties}
                requests={requests}
                onStatusUpdate={onStatusUpdate}
                onAddProperty={onAddProperty}
                onEditProperty={onEditProperty}
                onViewProperty={onViewProperty}
                onLogout={handleLogout}
            />
        );
    }

    return (
        <TenantDashboard
            user={user}
            requests={requests}
            onCancelRequest={onCancelRequest}
            onGoHome={onGoHome}
            onLogout={handleLogout}
        />
    );
};
