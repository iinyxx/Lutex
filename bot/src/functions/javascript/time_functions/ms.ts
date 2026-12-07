export default function ms(time: string): number {
    const millisecondsPerSecond = 1000;
    const millisecondsPerMinute = 60 * millisecondsPerSecond;
    const millisecondsPerHour = 60 * millisecondsPerMinute;
    const millisecondsPerDay = 24 * millisecondsPerHour;
    const millisecondsPerWeek = 7 * millisecondsPerDay;
    const millisecondsPerMonth = 30 * millisecondsPerDay;
    const millisecondsPerYear = 365 * millisecondsPerDay;

    let totalMilliseconds = 0;

    const regex = /(\d+)(mo|w|d|h|m|s|y)/g;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(time))) {
        const value = parseInt(match[1]);
        const unit = match[2] as 'mo' | 'w' | 'd' | 'h' | 'm' | 's' | 'y';

        switch (unit) {
            case 'mo':
                totalMilliseconds += value * millisecondsPerMonth;
                break;
            case 'w':
                totalMilliseconds += value * millisecondsPerWeek;
                break;
            case 'd':
                totalMilliseconds += value * millisecondsPerDay;
                break;
            case 'h':
                totalMilliseconds += value * millisecondsPerHour;
                break;
            case 'm':
                totalMilliseconds += value * millisecondsPerMinute;
                break;
            case 's':
                totalMilliseconds += value * millisecondsPerSecond;
                break;
            case 'y':
                totalMilliseconds += value * millisecondsPerYear;
                break;
            default:
                break;
        }
    }

    return totalMilliseconds;
}
