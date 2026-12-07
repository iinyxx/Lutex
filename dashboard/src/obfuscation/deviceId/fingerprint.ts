import sha512 from "../sha512/main";

interface BatteryManager {
    level: number;
    charging: boolean;
    chargingTime: number;
    dischargingTime: number;
}

interface NetworkInformation {
    type?: string;
    effectiveType?: string;
    downlink?: number;
    rtt?: number;
    saveData?: boolean;
}

interface NavigatorWithBattery extends Navigator {
    getBattery?: () => Promise<BatteryManager>;
}

interface NavigatorWithConnection extends Navigator {
    connection?: NetworkInformation;
    deviceMemory?: number;
}

interface WebGLInfo {
    vendor: string | null;
    renderer: string | null;
}

export interface ClientData {
    userAgent?: string | null;
    screenResolution: string | null;
    viewportSize?: string | null;
    devicePixelRatio?: number | null;
    language?: string | null;
    languages?: string[] | null;
    timezone?: string | null;
    ipAddress?: string | null;
    cpuCores: number | null;
    memory: number | null;
    battery: {
        level: number | null;
        charging: boolean | null;
    } | null;
    connection?: {
        type: string | null;
        effectiveType: string | null;
        downlink?: number | null;
        rtt?: number | null;
        saveData?: boolean | null;
    } | null;
    plugins?: string[];
    webGL?: WebGLInfo;
    canvasFingerprint?: string;
    audioFingerprint?: Float32Array;
    platform?: string | null;
    colorDepth?: number | null;
    pixelDepth?: number | null;
    isTouchDevice?: boolean;
    timezoneOffset?: number | null;
    graphicsCard?: string | null;
}

class Fingerprint {

    private getClientData = async (): Promise<ClientData> => {
        const navigatorWithBattery = navigator as NavigatorWithBattery;
        const navigatorWithConnection = navigator as NavigatorWithConnection;

        const batteryManager = navigatorWithBattery.getBattery
            ? await navigatorWithBattery.getBattery()
            : null;

        // const connection = navigatorWithConnection.connection || null;

        // const getWebGLInfo = (): WebGLInfo | null => {
        //     try {
        //         const canvas = document.createElement('canvas');
        //         const gl = canvas.getContext('webgl') as WebGLRenderingContext | null
        //             || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
        //         if (gl) {
        //             const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        //             return {
        //                 vendor: debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : null,
        //                 renderer: debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : null,
        //             };
        //         }
        //     } catch (error) {
        //         console.error('WebGL info error:', error);
        //     }
        //     return null;
        // };

        const getCanvasFingerprint = (): string | null => {
            try {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                if (ctx) {
                    ctx.textBaseline = "top";
                    ctx.font = "14px Arial";
                    ctx.fillText("Browser Fingerprint", 2, 2);
                    return canvas.toDataURL();
                }
            } catch (error) {
                console.error("Canvas fingerprint error:", error);
            }
            return null;
        };

        const getAudioFingerprint = async (): Promise<Float32Array | null> => {
            try {
                const context = new (
                    window.AudioContext || window.AudioContext
                )();
                const oscillator = context.createOscillator();
                const analyser = context.createAnalyser();
                oscillator.connect(analyser);
                oscillator.start(0);
                const array = new Float32Array(analyser.frequencyBinCount);
                analyser.getFloatFrequencyData(array);
                oscillator.stop();
                return array
                    .filter((value) => value !== -Infinity)
                    .slice(0, 10);
            } catch (error) {
                console.error("Audio fingerprint error:", error);
            }
            return null;
        };
        return {
            // userAgent: navigator.userAgent, // different
            screenResolution: `${screen.width}x${screen.height}`,
            // viewportSize: `${window.innerWidth}x${window.innerHeight}`, // different
            devicePixelRatio: window.devicePixelRatio || null,
            language: navigator.language,
            languages: navigator.languages ? [...navigator.languages] : null,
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
            // connection: connection
            //     ? {
            //         type: connection.type || null,
            //         effectiveType: connection.effectiveType || null,
            //         // downlink: connection.downlink || null, // different
            //         // rtt: connection.rtt || null, // different
            //         // saveData: connection.saveData || null, // different
            //     }
            //     : null,
            // plugins: navigator.plugins ? Array.from(navigator.plugins).map((plugin) => plugin.name) : undefined,
            // webGL: getWebGLInfo() ?? undefined,
            canvasFingerprint: getCanvasFingerprint() ?? undefined,
            audioFingerprint: (await getAudioFingerprint()) ?? undefined,
            platform: navigator.platform || null,
            colorDepth: screen.colorDepth || null,
            pixelDepth: screen.pixelDepth || null,
            isTouchDevice:
                "ontouchstart" in window || navigator.maxTouchPoints > 0,
            timezoneOffset: new Date().getTimezoneOffset(),
            // graphicsCard: getGraphicsCardInfo(), // different
        };
    };

    public async DeviceProperties(): Promise<ClientData> {
        const deviceSpecefications = await this.getClientData();
        return deviceSpecefications;
    }



    private createEntropicSeed(input: string): number[] {
        const seed = new Array(64).fill(0);
        let chaos = input.length;

        for (let i = 0; i < input.length; i++) {
            const charCode = input.charCodeAt(i);
            chaos = (chaos << 5) - chaos + charCode;
            chaos ^= (chaos >> 13) | (chaos << 19);
            seed[i % 64] = (seed[i % 64] + chaos) & 0xff;
        }

        return seed.map(
            (v, idx) =>
                (v ^ (seed[(idx + 17) % 64] << 3)) +
                (seed[(idx + 41) % 64] >> 2),
        );
    }

    private nonlinearPass(state: number[], modifier: number): number[] {
        const phase1 = state.map((v, i) => {
            const rotated = ((v << 3) | (v >> 5)) & 0xff;
            return rotated ^ modifier ^ (i * 179426491);
        });

        const phase2 = phase1.slice();
        for (let i = 0; i < 64; i++) {
            const prev = phase2[(i + 63) % 64];
            const next = phase2[(i + 1) % 64];
            phase2[i] = ((phase2[i] + (prev & next)) | (prev ^ next)) & 0xff;
        }

        const sbox = this.generateDynamicSBox(modifier);
        return phase2.map((v, i) => sbox[(v + i) % 256]);
    }

    private generateDynamicSBox(seed: number): number[] {
        const sbox = Array.from({ length: 256 }, (_, i) => i);
        let state = seed;
        for (let i = 255; i > 0; i--) {
            state = (state * 48721 + 1013904223) & 0xffffffff;
            const j = Math.abs(state) % (i + 1);
            [sbox[i], sbox[j]] = [sbox[j], sbox[i]];
        }
        return sbox.map((v) => ((v << 4) ^ (v >> 4) ^ 0xaa) & 0xff);
    }

    private finalizeHash(state: number[]): string {
        let hash = "";
        for (let i = 0; i < 32; i++) {
            const a = state[i];
            const b = state[63 - i];
            const mixed = (a ^ b) + (a & b) * 2;
            hash += ((mixed << 1) ^ 0x1f4d3c2b).toString(16).padStart(2, "0");
        }

        return hash.split("").reverse().join("").slice(0, 64);
    }

    private hashingFirstHalfOfFingerprint(data: string): string {
        let fingerprint = this.createEntropicSeed(data);
        for (let i = 0; i < 7; i++) {
            fingerprint = this.nonlinearPass(
                fingerprint,
                data.charCodeAt(i % data.length),
            );
        }
        return this.finalizeHash(fingerprint);
    }

    private processSecondHalf(input: string): string {
        const BLOCK_SIZE = 64;
        const ROUNDS = 7;

        let state = Buffer.from(input);
        for (let round = 0; round < ROUNDS; round++) {
            const newState = Buffer.alloc(state.length);
            for (let i = 0; i < state.length; i++) {
                const prev = state[(i + state.length - 1) % state.length];
                const next = state[(i + 1) % state.length];
                newState[i] = (state[i] ^ (prev & next)) + round;
            }
            state = newState;

            const matrixMixed = Buffer.alloc(BLOCK_SIZE);
            for (let i = 0; i < BLOCK_SIZE; i++) {
                let val = 0;
                for (let j = 0; j < BLOCK_SIZE; j++) {
                    val ^= state[(i + j) % BLOCK_SIZE] * (j + 1);
                }
                matrixMixed[i] = val & 0xff;
            }
            state = matrixMixed;

            const roundConstant = sha512(round.toString()).slice(0, BLOCK_SIZE);
            state = Buffer.from(
                state.map((b, i) => (b + roundConstant.charCodeAt(i)) % 256),
            );
        }

        let hash = sha512(state.toString("hex"));
        for (let i = 0; i < 3; i++) {
            hash = sha512(Buffer.from(hash).reverse().toString("hex"));
        }

        return hash;
    }

    private mergeHashes(hash1: string, hash2: string): string {
        const merged = Buffer.alloc(128);
        const buf1 = Buffer.from(hash1);
        const buf2 = Buffer.from(hash2);

        for (let i = 0; i < 64; i++) {
            merged[i * 2] = (buf1[i] ^ buf2[63 - i]) + i;
            merged[i * 2 + 1] = (buf2[i] ^ buf1[63 - i]) - i;
        }

        let finalHash = sha512(merged.toString("hex"));
        for (let i = 0; i < 5; i++) {
            finalHash = sha512(finalHash + i.toString());
        }

        return finalHash;
    }

    private SplittingData(data: ClientData): string {
        const dataString = JSON.stringify(data);
        const half = Math.ceil(dataString.length / 2);
        const firstHalf = dataString.slice(0, half);
        const secondHalf = dataString.slice(half);

        const firstHash = this.hashingFirstHalfOfFingerprint(firstHalf);
        const secondHash = this.processSecondHalf(secondHalf);

        return this.mergeHashes(firstHash, secondHash);
    }

    public async GetFingerprint(): Promise<string> {
        const fingerprint = await this.DeviceProperties();
        return this.SplittingData(fingerprint);
    }
}

export default Fingerprint;
