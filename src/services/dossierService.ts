/**
 * Dossier Service
 * 
 * Complete dossier management with versioning and localStorage persistence.
 * Design ethos: NO SHORTCUTS. NO EXCUSES. NO BULLSHIT.
 */

// ============================================================================
// Types
// ============================================================================

import { BOM } from './pricingService';
import { BoardReport } from './boardService';

export interface DossierVersion {
    id: string;
    timestamp: number;
    pieceName: string;
    narrative: string;
    seoTags: string[];
    visual_prompt: string;
    era_fusion: string;
    materials: string[];
    imageData?: string;
    techPack?: {
        orthographicPrompt: string;
        manufacturingSpecs: string;
        materialManifesto: string;
    };
    cadModelUrl?: string;
    pricing?: {
        bom: BOM;
        estimateId: string;
    };
    boardReport?: BoardReport;
}

export interface DossierLocks {
    name: boolean;
    narrative: boolean;
    tags: boolean;
    image: boolean;
}

export interface Dossier {
    id: string;
    createdAt: number;
    updatedAt: number;
    currentVersionId: string;
    versions: DossierVersion[];
    locked: DossierLocks;
}

export interface DossierInput {
    pieceName: string;
    narrative: string;
    seoTags: string[];
    visual_prompt?: string;
    era_fusion?: string;
    materials?: string[];
    imageUrl?: string;
    techPack?: {
        orthographicPrompt: string;
        manufacturingSpecs: string;
        materialManifesto: string;
    };
    cadModelUrl?: string;
    pricing?: {
        bom: BOM;
        estimateId: string;
    };
    boardReport?: BoardReport;
}

// ============================================================================
// Storage Keys
// ============================================================================

const STORAGE_KEY = 'alejandra_dossiers';

// ============================================================================
// Utility Functions
// ============================================================================

function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

function loadFromStorage(): Dossier[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        return JSON.parse(raw) as Dossier[];
    } catch (error) {
        console.error('[DossierService] Failed to load from storage:', error);
        return [];
    }
}

function saveToStorage(dossiers: Dossier[]): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dossiers));
    } catch (error) {
        console.error('[DossierService] Failed to save to storage:', error);
    }
}

// ============================================================================
// Core Service Functions
// ============================================================================

/**
 * Create a new dossier with an initial version
 */
export function createDossier(input: DossierInput): Dossier {
    const now = Date.now();
    const versionId = generateId();

    const initialVersion: DossierVersion = {
        id: versionId,
        timestamp: now,
        pieceName: input.pieceName,
        narrative: input.narrative,
        seoTags: input.seoTags,
        visual_prompt: input.visual_prompt || '',
        era_fusion: input.era_fusion || '',
        materials: input.materials || [],
        imageData: input.imageUrl,
        techPack: input.techPack,
        cadModelUrl: input.cadModelUrl,
        pricing: input.pricing,
        boardReport: input.boardReport,
    };

    const dossier: Dossier = {
        id: generateId(),
        createdAt: now,
        updatedAt: now,
        currentVersionId: versionId,
        versions: [initialVersion],
        locked: {
            name: false,
            narrative: false,
            tags: false,
            image: false,
        },
    };

    // Save to storage
    const dossiers = loadFromStorage();
    dossiers.push(dossier);
    saveToStorage(dossiers);

    console.log(`[DossierService] Created dossier: ${dossier.id}`);
    return dossier;
}

/**
 * Get the current version of a dossier
 */
export function getCurrentVersion(dossier: Dossier): DossierVersion | undefined {
    return dossier.versions.find(v => v.id === dossier.currentVersionId);
}

/**
 * Get all dossiers from storage
 */
export function getAllDossiers(): Dossier[] {
    return loadFromStorage();
}

/**
 * Get a single dossier by ID
 */
export function getDossier(id: string): Dossier | undefined {
    const dossiers = loadFromStorage();
    return dossiers.find(d => d.id === id);
}

/**
 * Update a dossier with new field values.
 * Creates a new version in the history.
 */
export function updateDossier(
    id: string,
    updates: Partial<Omit<DossierVersion, 'id' | 'timestamp'>>
): Dossier | undefined {
    const dossiers = loadFromStorage();
    const index = dossiers.findIndex(d => d.id === id);

    if (index === -1) {
        console.error(`[DossierService] Dossier not found: ${id}`);
        return undefined;
    }

    const dossier = dossiers[index];
    const currentVersion = getCurrentVersion(dossier);

    if (!currentVersion) {
        console.error(`[DossierService] Current version not found for dossier: ${id}`);
        return undefined;
    }

    const now = Date.now();
    const newVersionId = generateId();

    // Create new version preserving unchanged fields
    const newVersion: DossierVersion = {
        id: newVersionId,
        timestamp: now,
        pieceName: updates.pieceName ?? currentVersion.pieceName,
        narrative: updates.narrative ?? currentVersion.narrative,
        seoTags: updates.seoTags ?? currentVersion.seoTags,
        visual_prompt: updates.visual_prompt ?? currentVersion.visual_prompt,
        era_fusion: updates.era_fusion ?? currentVersion.era_fusion,
        materials: updates.materials ?? currentVersion.materials,
        imageData: updates.imageData ?? currentVersion.imageData,
        techPack: updates.techPack ?? currentVersion.techPack,
        cadModelUrl: updates.cadModelUrl ?? currentVersion.cadModelUrl,
        pricing: updates.pricing ?? currentVersion.pricing,
        boardReport: updates.boardReport ?? currentVersion.boardReport,
    };

    // Update dossier
    dossier.versions.push(newVersion);
    dossier.currentVersionId = newVersionId;
    dossier.updatedAt = now;

    // Keep only last 20 versions to prevent storage bloat
    if (dossier.versions.length > 20) {
        dossier.versions = dossier.versions.slice(-20);
    }

    dossiers[index] = dossier;
    saveToStorage(dossiers);

    console.log(`[DossierService] Updated dossier: ${id}, new version: ${newVersionId}`);
    return dossier;
}

/**
 * Update the lock status for fields
 */
export function updateLocks(id: string, locks: Partial<DossierLocks>): Dossier | undefined {
    const dossiers = loadFromStorage();
    const index = dossiers.findIndex(d => d.id === id);

    if (index === -1) return undefined;

    const dossier = dossiers[index];
    dossier.locked = { ...dossier.locked, ...locks };
    dossier.updatedAt = Date.now();

    dossiers[index] = dossier;
    saveToStorage(dossiers);

    console.log(`[DossierService] Updated locks for dossier: ${id}`, locks);
    return dossier;
}

/**
 * Revert a dossier to a previous version
 */
export function revertToVersion(dossierId: string, versionId: string): Dossier | undefined {
    const dossiers = loadFromStorage();
    const index = dossiers.findIndex(d => d.id === dossierId);

    if (index === -1) return undefined;

    const dossier = dossiers[index];
    const targetVersion = dossier.versions.find(v => v.id === versionId);

    if (!targetVersion) {
        console.error(`[DossierService] Version not found: ${versionId}`);
        return undefined;
    }

    // Create a new version that copies the old one (preserves history)
    const now = Date.now();
    const newVersionId = generateId();
    const revertedVersion: DossierVersion = {
        ...targetVersion,
        id: newVersionId,
        timestamp: now,
    };

    dossier.versions.push(revertedVersion);
    dossier.currentVersionId = newVersionId;
    dossier.updatedAt = now;

    dossiers[index] = dossier;
    saveToStorage(dossiers);

    console.log(`[DossierService] Reverted dossier ${dossierId} to version ${versionId}`);
    return dossier;
}

/**
 * Delete a dossier permanently
 */
export function deleteDossier(id: string): boolean {
    const dossiers = loadFromStorage();
    const filtered = dossiers.filter(d => d.id !== id);

    if (filtered.length === dossiers.length) {
        console.error(`[DossierService] Dossier not found for deletion: ${id}`);
        return false;
    }

    saveToStorage(filtered);
    console.log(`[DossierService] Deleted dossier: ${id}`);
    return true;
}

/**
 * Get version history for a dossier (newest first)
 */
export function getVersionHistory(dossierId: string): DossierVersion[] {
    const dossier = getDossier(dossierId);
    if (!dossier) return [];

    return [...dossier.versions].sort((a, b) => b.timestamp - a.timestamp);
}

/**
 * Check if a specific field can be regenerated (not locked)
 */
export function canRegenerate(dossier: Dossier, field: keyof DossierLocks): boolean {
    return !dossier.locked[field];
}

/**
 * Export dossier as a clean JSON object
 */
export function exportDossier(dossier: Dossier): object {
    const current = getCurrentVersion(dossier);
    if (!current) return {};

    return {
        pieceName: current.pieceName,
        narrative: current.narrative,
        seoTags: current.seoTags,
        era_fusion: current.era_fusion,
        materials: current.materials,
        visual_prompt: current.visual_prompt,
        createdAt: new Date(dossier.createdAt).toISOString(),
        updatedAt: new Date(dossier.updatedAt).toISOString(),
        versionCount: dossier.versions.length,
        source: 'AlejandraInDesign',
    };
}
