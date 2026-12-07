export default function formatDuration(ms: number): string {
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));

    const daysDisplay = days > 0 ? `${days} day${days > 1 ? 's' : ''}, ` : '';
    const hoursDisplay = hours > 0 ? `${hours} hour${hours > 1 ? 's' : ''}, ` : '';
    const minutesDisplay = minutes > 0 ? `${minutes} minute${minutes > 1 ? 's' : ''}, ` : '';
    const secondsDisplay = seconds > 0 ? `${seconds} second${seconds > 1 ? 's' : ''}` : '';

    return `${daysDisplay}${hoursDisplay}${minutesDisplay}${secondsDisplay}`.replace(/,\s*$/, '');
}
