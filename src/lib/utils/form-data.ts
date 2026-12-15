

export type FormDataValue = string | File | FormDataValue[] | undefined;

export interface FormDataToObjectOptions {
  /** Convertit une chaîne vide ("") en undefined (true par défaut). */
  emptyStringAsUndefined?: boolean;
  /** Regroupe les clés répétées dans un tableau (true par défaut). */
  preserveArrays?: boolean;
}

export const formDataToObject = <
  T extends Record<string, unknown> = Record<string, FormDataValue>,
>(
  formData: FormData,
  options: FormDataToObjectOptions = {},
): T => {
  const { emptyStringAsUndefined = true, preserveArrays = true } = options;
  const result: Record<string, FormDataValue> = {};

  for (const [key, rawValue] of formData.entries()) {
    // Préserver les instances File (et Blob) intactes
    let normalizedValue: FormDataValue;

    if (rawValue instanceof File) {
      normalizedValue = rawValue;
    } else if (rawValue === "" && emptyStringAsUndefined) {
      normalizedValue = undefined;
    } else {
      normalizedValue = rawValue;
    }

    if (preserveArrays && key in result) {
      const existing = result[key];
      result[key] = Array.isArray(existing)
        ? [...existing, normalizedValue]
        : [existing, normalizedValue];
    } else {
      result[key] = normalizedValue;
    }
  }

  return result as T;
};