/**
 * Dossier Context
 * 
 * Global state management for dossiers with auto-persistence.
 * Provides dossier actions to all components.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
    Dossier,
    DossierVersion,
    DossierInput,
    DossierLocks,
    createDossier as createDossierService,
    getAllDossiers,
    updateDossier as updateDossierService,
    deleteDossier as deleteDossierService,
    revertToVersion as revertToVersionService,
    updateLocks as updateLocksService,
    getCurrentVersion,
    getVersionHistory,
} from '../services/dossierService';

// ============================================================================
// Context Types
// ============================================================================

interface DossierContextValue {
    // State
    dossiers: Dossier[];
    isLoading: boolean;

    // Actions
    addDossier: (input: DossierInput) => Dossier;
    updateDossier: (id: string, updates: Partial<Omit<DossierVersion, 'id' | 'timestamp'>>) => Dossier | undefined;
    deleteDossier: (id: string) => boolean;
    revertToVersion: (dossierId: string, versionId: string) => Dossier | undefined;
    updateLocks: (id: string, locks: Partial<DossierLocks>) => Dossier | undefined;

    // Helpers
    getDossierById: (id: string) => Dossier | undefined;
    getCurrentVersionData: (dossier: Dossier) => DossierVersion | undefined;
    getHistory: (dossierId: string) => DossierVersion[];
    refreshDossiers: () => void;
}

// ============================================================================
// Context
// ============================================================================

const DossierContext = createContext<DossierContextValue | undefined>(undefined);

// ============================================================================
// Provider Component
// ============================================================================

interface DossierProviderProps {
    children: ReactNode;
}

export function DossierProvider({ children }: DossierProviderProps) {
    const [dossiers, setDossiers] = useState<Dossier[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load dossiers from storage on mount
    useEffect(() => {
        const loaded = getAllDossiers();
        setDossiers(loaded);
        setIsLoading(false);
        console.log(`[DossierContext] Loaded ${loaded.length} dossiers from storage`);
    }, []);

    // Refresh dossiers from storage
    const refreshDossiers = useCallback(() => {
        const loaded = getAllDossiers();
        setDossiers(loaded);
    }, []);

    // Add a new dossier
    const addDossier = useCallback((input: DossierInput): Dossier => {
        const newDossier = createDossierService(input);
        setDossiers(prev => [...prev, newDossier]);
        return newDossier;
    }, []);

    // Update an existing dossier
    const updateDossier = useCallback((
        id: string,
        updates: Partial<Omit<DossierVersion, 'id' | 'timestamp'>>
    ): Dossier | undefined => {
        const updated = updateDossierService(id, updates);
        if (updated) {
            setDossiers(prev => prev.map(d => d.id === id ? updated : d));
        }
        return updated;
    }, []);

    // Delete a dossier
    const deleteDossier = useCallback((id: string): boolean => {
        const success = deleteDossierService(id);
        if (success) {
            setDossiers(prev => prev.filter(d => d.id !== id));
        }
        return success;
    }, []);

    // Revert to a previous version
    const revertToVersion = useCallback((dossierId: string, versionId: string): Dossier | undefined => {
        const reverted = revertToVersionService(dossierId, versionId);
        if (reverted) {
            setDossiers(prev => prev.map(d => d.id === dossierId ? reverted : d));
        }
        return reverted;
    }, []);

    // Update field locks
    const updateLocks = useCallback((id: string, locks: Partial<DossierLocks>): Dossier | undefined => {
        const updated = updateLocksService(id, locks);
        if (updated) {
            setDossiers(prev => prev.map(d => d.id === id ? updated : d));
        }
        return updated;
    }, []);

    // Get a single dossier by ID
    const getDossierById = useCallback((id: string): Dossier | undefined => {
        return dossiers.find(d => d.id === id);
    }, [dossiers]);

    // Get current version data
    const getCurrentVersionData = useCallback((dossier: Dossier): DossierVersion | undefined => {
        return getCurrentVersion(dossier);
    }, []);

    // Get version history
    const getHistory = useCallback((dossierId: string): DossierVersion[] => {
        return getVersionHistory(dossierId);
    }, []);

    const value: DossierContextValue = {
        dossiers,
        isLoading,
        addDossier,
        updateDossier,
        deleteDossier,
        revertToVersion,
        updateLocks,
        getDossierById,
        getCurrentVersionData,
        getHistory,
        refreshDossiers,
    };

    return (
        <DossierContext.Provider value={value}>
            {children}
        </DossierContext.Provider>
    );
}

// ============================================================================
// Hook
// ============================================================================

export function useDossiers(): DossierContextValue {
    const context = useContext(DossierContext);
    if (!context) {
        throw new Error('useDossiers must be used within a DossierProvider');
    }
    return context;
}

// Re-export types for convenience
export type { Dossier, DossierVersion, DossierInput, DossierLocks };
