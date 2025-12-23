/**
 * Extract YouTube video ID from various URL formats
 * Supports: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID
 */
export function extractVideoId(url: string): string | null {
    if (!url) return null;

    // Pattern 1: youtube.com/watch?v=VIDEO_ID
    const watchPattern = /[?&]v=([^&]+)/;
    const watchMatch = url.match(watchPattern);
    if (watchMatch) return watchMatch[1];

    // Pattern 2: youtu.be/VIDEO_ID
    const shortPattern = /youtu\.be\/([^?&]+)/;
    const shortMatch = url.match(shortPattern);
    if (shortMatch) return shortMatch[1];

    // Pattern 3: youtube.com/embed/VIDEO_ID
    const embedPattern = /youtube\.com\/embed\/([^?&]+)/;
    const embedMatch = url.match(embedPattern);
    if (embedMatch) return embedMatch[1];

    return null;
}

/**
 * Check if a URL is a YouTube video URL
 */
export function isYouTubeUrl(url: string): boolean {
    if (!url) return false;
    return /youtube\.com|youtu\.be/.test(url);
}
