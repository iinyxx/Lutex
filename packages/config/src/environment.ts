import { z } from 'zod';

export function parseEnvironment<Schema extends z.ZodType>(
    service: string,
    schema: Schema,
    environment: unknown,
): z.infer<Schema> {
    const result = schema.safeParse(environment);

    if (!result.success) {
        const issues = result.error.issues
            .map((issue) => `${issue.path.join('.') || 'environment'}: ${issue.message}`)
            .join(', ');

        throw new Error(`Invalid ${service} configuration: ${issues}`);
    }

    return result.data;
}

export function firstConfiguredValue(
    ...values: Array<string | undefined>
): string | undefined {
    return values.find((value) => value !== undefined && value !== '');
}
