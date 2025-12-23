import { useRef, useCallback, useState } from 'react';
import { learningService, LearningResourceStatus } from '../services/learningService';

const SEEK_THRESHOLD_SECONDS = 2;
const SAVE_DEBOUNCE_MS = 10000; // 10 seconds for regular saves
const SEEK_SAVE_DEBOUNCE_MS = 2000; // 2 seconds for seek-triggered saves

interface ProgressUpdate {
    accumulatedPlaySeconds: number;
    maxWatchedSeconds: number;
    durationSeconds: number;  // ✅ Actual duration from player
    status: LearningResourceStatus;
}

interface UseDebouncedSaveReturn {
    updateProgress: (update: ProgressUpdate) => void;
    flush: () => Promise<void>;
    isSaving: boolean;
}

/**
 * Custom hook for debounced progress saving
 * Handles two types of saves:
 * 1. Regular debounced saves (10s) for accumulated play time
 * 2. Quick saves (2s) for seek-forward events
 */
export function useDebouncedSave(
    resourceId: number,
    durationMinutes: number | null
): UseDebouncedSaveReturn {
    const [isSaving, setIsSaving] = useState(false);
    const latestUpdate = useRef<ProgressUpdate | null>(null);
    const regularDebounceTimer = useRef<number | null>(null);
    const seekDebounceTimer = useRef<number | null>(null);
    const retryCount = useRef(0);
    const lastSavedMaxSeconds = useRef(0);

    const saveToBackend = useCallback(async (update: ProgressUpdate, isSeekSave: boolean = false) => {
        if (!update) return;

        try {
            setIsSaving(true);

            // Convert accumulated play seconds to minutes
            const timeSpentMinutes = Math.floor(update.accumulatedPlaySeconds / 60);

            // Determine status based on maxWatchedSeconds
            let status = update.status;
            if (durationMinutes && durationMinutes > 0) {
                const durationSeconds = durationMinutes * 60;
                const percentWatched = (update.maxWatchedSeconds / durationSeconds) * 100;

                if (percentWatched >= 95) {
                    status = 'COMPLETED';
                } else if (update.maxWatchedSeconds > 0) {
                    status = 'IN_PROGRESS';
                }
            }

            // Only save if we're not regressing
            if (update.maxWatchedSeconds >= lastSavedMaxSeconds.current) {
                const lastPositionSeconds = Math.floor(update.maxWatchedSeconds);
                const durationSeconds = update.durationSeconds || null;  // ✅ Use actual duration from player
                await learningService.trackProgress(resourceId, timeSpentMinutes, lastPositionSeconds, durationSeconds, status);
                lastSavedMaxSeconds.current = update.maxWatchedSeconds;
                retryCount.current = 0; // Reset retry count on success

                if (process.env.NODE_ENV === 'development') {
                    console.debug(`[Progress Save] ${isSeekSave ? 'Seek' : 'Regular'} save:`, {
                        resourceId,
                        timeSpentMinutes,
                        lastPositionSeconds,
                        maxWatchedSeconds: update.maxWatchedSeconds,
                        status
                    });
                }
            }
        } catch (error) {
            console.error('Failed to save progress:', error);

            // Exponential backoff retry
            retryCount.current++;
            const backoffDelay = Math.min(1000 * Math.pow(2, retryCount.current), 10000);

            window.setTimeout(() => {
                if (latestUpdate.current) {
                    saveToBackend(latestUpdate.current, isSeekSave);
                }
            }, backoffDelay);
        } finally {
            setIsSaving(false);
        }
    }, [resourceId, durationMinutes]);

    const scheduleRegularSave = useCallback(() => {
        // Clear existing timer
        if (regularDebounceTimer.current) {
            clearTimeout(regularDebounceTimer.current);
        }

        // Schedule new save in 10 seconds
        regularDebounceTimer.current = window.setTimeout(() => {
            if (latestUpdate.current) {
                saveToBackend(latestUpdate.current, false);
            }
        }, SAVE_DEBOUNCE_MS);
    }, [saveToBackend]);

    const scheduleSeekSave = useCallback(() => {
        // Clear existing seek timer
        if (seekDebounceTimer.current) {
            clearTimeout(seekDebounceTimer.current);
        }

        // Schedule quick save in 2 seconds
        seekDebounceTimer.current = window.setTimeout(() => {
            if (latestUpdate.current) {
                saveToBackend(latestUpdate.current, true);
            }
        }, SEEK_SAVE_DEBOUNCE_MS);
    }, [saveToBackend]);

    const updateProgress = useCallback((update: ProgressUpdate, isSeekForward: boolean = false) => {
        latestUpdate.current = update;

        // Always schedule regular save
        scheduleRegularSave();

        // If this is a seek forward, also schedule a quick save
        if (isSeekForward) {
            scheduleSeekSave();
        }
    }, [scheduleRegularSave, scheduleSeekSave]);

    const flush = useCallback(async () => {
        // Clear pending timers
        if (regularDebounceTimer.current) {
            clearTimeout(regularDebounceTimer.current);
            regularDebounceTimer.current = null;
        }
        if (seekDebounceTimer.current) {
            clearTimeout(seekDebounceTimer.current);
            seekDebounceTimer.current = null;
        }

        // Save immediately if there's pending data
        if (latestUpdate.current) {
            await saveToBackend(latestUpdate.current, false);
            latestUpdate.current = null;
        }
    }, [saveToBackend]);

    return {
        updateProgress: (update: ProgressUpdate) => updateProgress(update, false),
        flush,
        isSaving
    };
}
