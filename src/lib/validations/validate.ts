import { z } from "zod";

export type ValidationSuccess<TData> = {
  success: true;
  data: TData;
};

export type ValidationFailure = {
  success: false;
  errors: Record<string, string[] | undefined>;
  formErrors: string[];
};

export type ValidationResult<TData> = ValidationSuccess<TData> | ValidationFailure;

export function validateWithSchema<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  rawInput: unknown,
): ValidationResult<z.infer<TSchema>> {
  const parsed = schema.safeParse(rawInput);

  if (!parsed.success) {
    const flattened = parsed.error.flatten();

    return {
      success: false,
      errors: flattened.fieldErrors,
      formErrors: flattened.formErrors,
    };
  }

  return {
    success: true,
    data: parsed.data,
  };
}