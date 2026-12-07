// Extend Navigator for custom properties
interface BatteryManager {
    level: number;
    charging: boolean;
    chargingTime: number;
    dischargingTime: number;
}

interface NetworkInformation {
    type?: string;
    effectiveType?: string;
}

interface NavigatorWithBattery extends Navigator {
    getBattery?: () => Promise<BatteryManager>;
}

interface NavigatorWithConnection extends Navigator {
    connection?: NetworkInformation;
    deviceMemory?: number;
}

interface ClientData {
    userAgent: string | null;
    screenResolution: string | null;
    viewportSize: string | null;
    devicePixelRatio: number | null;
    language: string | null;
    languages: string[] | null;
    timezone: string | null;
    ipAddress: string | null;
    cpuCores: number | null;
    memory: number | null;
    battery: {
        level: number | null;
        charging: boolean | null;
    } | null;
    connection: {
        type: string | null;
        effectiveType: string | null;
    } | null;
    plugins: string[];
}

export const getClientData = async (): Promise<ClientData> => {
    const navigatorWithBattery = navigator as NavigatorWithBattery;
    const navigatorWithConnection = navigator as NavigatorWithConnection;

    const batteryManager = navigatorWithBattery.getBattery
        ? await navigatorWithBattery.getBattery()
        : null;

    const connection = navigatorWithConnection.connection || null;

    return {
        userAgent: navigator.userAgent,
        screenResolution: `${screen.width}x${screen.height}`,
        viewportSize: `${window.innerWidth}x${window.innerHeight}`,
        devicePixelRatio: window.devicePixelRatio,
        language: navigator.language,
        languages: navigator.languages ? [...navigator.languages] : [],
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        ipAddress: null, // Fetch IP separately if needed
        cpuCores: navigator.hardwareConcurrency || null,
        memory: navigatorWithConnection.deviceMemory || null,
        battery: batteryManager
            ? {
                  level: batteryManager.level,
                  charging: batteryManager.charging,
              }
            : null,
        connection: connection
            ? {
                  type: connection.type || null,
                  effectiveType: connection.effectiveType || null,
              }
            : null,
        plugins: Array.from(navigator.plugins).map((plugin) => plugin.name),
    };
};
