declare module "cookie-signature" {
    export function unsign(value: string, secret: string): string | false;
}
