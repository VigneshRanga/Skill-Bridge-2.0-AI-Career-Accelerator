import { useState, useEffect, useRef } from 'react';
import YouTube, { YouTubeProps, YouTubePlayer } from 'react-youtube';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '../ui/dialog';
import { AlertCircle } from 'lucide-react';
import { LearningResourceStatus } from '../../services/learningService';

const SEEK_THRESHOLD_SECONDS = 2;
const SAMPLING_INTERVAL_MS = 1000; // 1 second

interface InlineYouTubeModalProps {
    resourceId: number;
    videoId: string;
    startSeconds: number;
    durationSeconds: number | null; // Initial duration from backend (may be inaccurate)
    title: string;
    onClose: () => void;
    onProgressUpdate: (update: {
        accumulatedPlaySeconds: number;
        maxWatchedSeconds: number;
        durationSeconds: number; // Accurate duration from player
        status: LearningResourceStatus;
        isSeekForward?: boolean;
    }) => void;
}

export default function InlineYouTubeModal({
    videoId,
    startSeconds,
    durationSeconds,
    title,
    onClose,
    onProgressUpdate,
}: InlineYouTubeModalProps) {
    // Player state
    const [playerState, setPlayerState] = useState<number>(-1); // -1: unstarted, 0: ended, 1: playing, 2: paused
    const [error, setError] = useState<string | null>(null);

    // Duration state - use player-reported duration (accurate)
    const [actualDurationSeconds, setActualDurationSeconds] = useState<number | null>(durationSeconds);

    // Progress tracking state
    const [maxWatchedSeconds, setMaxWatchedSeconds] = useState(startSeconds);
    const [accumulatedPlaySeconds, setAccumulatedPlaySeconds] = useState(0);

    // Refs for tracking
    const playerRef = useRef<YouTubePlayer | null>(null);
    const lastPlayerTime = useRef<number>(startSeconds);
    const samplingInterval = useRef<number | null>(null);
    const isVisible = useRef(true);

    // Page Visibility API - pause accumulation when tab hidden
    useEffect(() => {
        const handleVisibilityChange = () => {
            const wasVisible = isVisible.current;
            isVisible.current = !document.hidden;

            if (document.hidden && wasVisible) {
                // Tab just became hidden - flush current progress
                if (maxWatchedSeconds > 0 || accumulatedPlaySeconds > 0) {
                    onProgressUpdate({
                        accumulatedPlaySeconds,
                        maxWatchedSeconds,
                        durationSeconds: actualDurationSeconds || 0,
                        status: 'IN_PROGRESS'
                    });
                }

                if (process.env.NODE_ENV === 'development') {
                    console.debug('[Visibility] Tab hidden, progress flushed');
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [maxWatchedSeconds, accumulatedPlaySeconds, onProgressUpdate]);

    // Sampling playback position every 1 second
    useEffect(() => {
        if (playerState === 1 && isVisible.current && playerRef.current) {
            // Playing and visible - start sampling
            samplingInterval.current = window.setInterval(async () => {
                if (playerRef.current && isVisible.current) {
                    try {
                        const currentTime = await playerRef.current.getCurrentTime();
                        const delta = currentTime - lastPlayerTime.current;
                        const absDelta = Math.abs(delta);

                        // Detect seek
                        const isSeek = absDelta > SEEK_THRESHOLD_SECONDS;

                        if (isSeek) {
                            // Seek detected
                            if (process.env.NODE_ENV === 'development') {
                                console.debug('[Seek Detected]', {
                                    from: lastPlayerTime.current.toFixed(2),
                                    to: currentTime.toFixed(2),
                                    delta: delta.toFixed(2)
                                });
                            }

                            // Update max position if seeking forward
                            if (currentTime > maxWatchedSeconds) {
                                setMaxWatchedSeconds(currentTime);

                                // Trigger progress update with seek flag
                                onProgressUpdate({
                                    accumulatedPlaySeconds,
                                    maxWatchedSeconds: currentTime,
                                    durationSeconds: actualDurationSeconds || 0,
                                    status: 'IN_PROGRESS',
                                    isSeekForward: true
                                });

                                if (process.env.NODE_ENV === 'development') {
                                    console.debug('[Max Position Updated]', {
                                        newMax: currentTime.toFixed(2),
                                        progress: durationSeconds ? `${((currentTime / durationSeconds) * 100).toFixed(1)}%` : 'unknown'
                                    });
                                }
                            }
                        } else if (delta > 0 && delta < SEEK_THRESHOLD_SECONDS) {
                            // Normal playback - accumulate time
                            setAccumulatedPlaySeconds(prev => {
                                const newAccumulated = prev + delta;
                                return newAccumulated;
                            });

                            // Update max position if current time exceeds it
                            if (currentTime > maxWatchedSeconds) {
                                setMaxWatchedSeconds(currentTime);
                            }

                            // Regular progress update (will be debounced by parent)
                            onProgressUpdate({
                                accumulatedPlaySeconds: accumulatedPlaySeconds + delta,
                                maxWatchedSeconds: Math.max(maxWatchedSeconds, currentTime),
                                durationSeconds: actualDurationSeconds || 0,
                                status: 'IN_PROGRESS'
                            });
                        }

                        // Update last player time
                        lastPlayerTime.current = currentTime;

                    } catch (err) {
                        console.error('Error sampling playback position:', err);
                    }
                }
            }, SAMPLING_INTERVAL_MS);
        } else {
            // Not playing or not visible - clear interval
            if (samplingInterval.current) {
                clearInterval(samplingInterval.current);
                samplingInterval.current = null;
            }
        }

        return () => {
            if (samplingInterval.current) {
                clearInterval(samplingInterval.current);
            }
        };
    }, [playerState, maxWatchedSeconds, accumulatedPlaySeconds, durationSeconds, onProgressUpdate]);

    // Cleanup on unmount - flush progress
    useEffect(() => {
        return () => {
            if (maxWatchedSeconds > 0 || accumulatedPlaySeconds > 0) {
                onProgressUpdate({
                    accumulatedPlaySeconds,
                    maxWatchedSeconds,
                    durationSeconds: actualDurationSeconds || 0,
                    status: playerState === 0 ? 'COMPLETED' : 'IN_PROGRESS'
                });
            }
        };
    }, []);

    const onReady: YouTubeProps['onReady'] = async (event) => {
        playerRef.current = event.target;

        // Get accurate duration from YouTube player
        try {
            const playerDuration = await event.target.getDuration();

            if (playerDuration > 0) {
                setActualDurationSeconds(playerDuration);

                if (process.env.NODE_ENV === 'development') {
                    console.debug('[Player Ready] Accurate duration from player:', {
                        playerDuration,
                        backendDuration: durationSeconds,
                        startSeconds
                    });
                }
            } else {
                console.warn('[Player Ready] Duration unavailable from player, using backend value');
            }
        } catch (err) {
            console.error('[Player Ready] Error getting duration:', err);
        }

        // Start at saved position
        if (startSeconds > 0) {
            event.target.seekTo(startSeconds, true);
            lastPlayerTime.current = startSeconds;
        }
    };

    const onStateChange: YouTubeProps['onStateChange'] = async (event) => {
        const newState = event.data;
        setPlayerState(newState);

        // Update last player time when state changes
        if (playerRef.current) {
            try {
                const currentTime = await playerRef.current.getCurrentTime();
                lastPlayerTime.current = currentTime;

                if (process.env.NODE_ENV === 'development') {
                    console.debug('[State Change]', {
                        state: newState === 1 ? 'PLAYING' : newState === 2 ? 'PAUSED' : newState === 0 ? 'ENDED' : 'OTHER',
                        currentTime: currentTime.toFixed(2)
                    });
                }
            } catch (err) {
                console.error('Error getting current time on state change:', err);
            }
        }

        // Handle video ended
        if (newState === 0) {
            // Video ended - set max to duration and mark as completed
            const finalMaxSeconds = durationSeconds || maxWatchedSeconds;
            setMaxWatchedSeconds(finalMaxSeconds);

            onProgressUpdate({
                accumulatedPlaySeconds,
                maxWatchedSeconds: finalMaxSeconds,
                durationSeconds: actualDurationSeconds || finalMaxSeconds,
                status: 'COMPLETED',
                isSeekForward: true // Trigger immediate save
            });

            if (process.env.NODE_ENV === 'development') {
                console.debug('[Video Ended]', {
                    accumulatedPlaySeconds,
                    maxWatchedSeconds: finalMaxSeconds
                });
            }
        }

        // Handle pause - flush progress
        if (newState === 2) {
            onProgressUpdate({
                accumulatedPlaySeconds,
                maxWatchedSeconds,
                durationSeconds: actualDurationSeconds || 0,
                status: 'IN_PROGRESS'
            });
        }
    };

    const onError: YouTubeProps['onError'] = (event) => {
        console.error('YouTube player error:', event);
        setError('This video is unavailable or has been removed. Please try another resource.');
    };

    const handleClose = () => {
        // Flush progress before closing
        if (maxWatchedSeconds > 0 || accumulatedPlaySeconds > 0) {
            onProgressUpdate({
                accumulatedPlaySeconds,
                maxWatchedSeconds,
                durationSeconds: actualDurationSeconds || 0,
                status: playerState === 0 ? 'COMPLETED' : 'IN_PROGRESS'
            });
        }
        onClose();
    };

    const opts: YouTubeProps['opts'] = {
        height: '500',
        width: '500',
        playerVars: {
            autoplay: 1,
            start: Math.floor(startSeconds),
        },
    };

    // Calculate progress percent based on max position and ACCURATE player duration
    const progressPercent = actualDurationSeconds && actualDurationSeconds > 0
        ? Math.min(100, (maxWatchedSeconds / actualDurationSeconds) * 100)
        : null;

    return (
        <Dialog open={true} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[550px]">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>

                {error ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
                        <p className="text-gray-700 mb-4">{error}</p>
                        <button
                            onClick={handleClose}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center">
                        <YouTube
                            videoId={videoId}
                            opts={opts}
                            onReady={onReady}
                            onStateChange={onStateChange}
                            onError={onError}
                        />

                        {progressPercent !== null && (
                            <div className="mt-4 w-full">
                                <div className="flex justify-between text-sm text-gray-600 mb-1">
                                    <span>Progress (farthest position)</span>
                                    <span>{progressPercent.toFixed(0)}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                        style={{ width: `${progressPercent}%` }}
                                    />
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                    Watch time: {Math.floor(accumulatedPlaySeconds / 60)}m {Math.floor(accumulatedPlaySeconds % 60)}s
                                </div>
                            </div>
                        )}

                        {!durationSeconds && (
                            <div className="text-sm text-gray-600 text-center mt-4">
                                Duration unknown
                            </div>
                        )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
