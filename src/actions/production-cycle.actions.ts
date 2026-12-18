"use server";

import { revalidatePath } from "next/cache";
import { formDataToObject } from "@/lib/utils/form-data";
import {
  productionCycleSchema,
  updateProductionCycleSchema,
  type ProductionCycleInput,
  type UpdateProductionCycleInput,
} from "@/lib/validations/production-cycle";
import { validateWithSchema } from "@/lib/validations/validate";
import {
  productionCycleService,
  ProductionCycleServiceError,
} from "@/services/production-cycle.services";

type ActionError = {
  code:
    | "VALIDATION_ERROR"
    | "NOT_FOUND"
    | "BUSINESS_RULE_VIOLATION"
    | "INTERNAL_ERROR";
  message: string;
  fieldErrors?: Record<string, string[]>;
  formErrors?: string[];
};

function handleActionError(error: unknown): ActionError {
  if (error instanceof ProductionCycleServiceError) {
    if (error.code === "NOT_FOUND") {
      return {
        code: "NOT_FOUND",
        message: error.message,
      };
    }

    return {
      code: "BUSINESS_RULE_VIOLATION",
      message: error.message,
    };
  }

  console.error("Production cycle action error:", error);

  return {
    code: "INTERNAL_ERROR",
    message: "Une erreur inattendue est survenue. Veuillez réessayer.",
  };
}

function isValidId(id: number): boolean {
  return Number.isInteger(id) && id > 0;
}

/**
 * Create new production cycle
 * @param formData
 * @returns Production cycle
 */
export async function createProductionCycleAction(formData: FormData) {
  const rawObject = formDataToObject<Record<string, unknown>>(formData);
  const validation = validateWithSchema(productionCycleSchema, rawObject);

  if (!validation.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR" as const,
        message: "Please check all informations",
        fieldErrors: validation.errors,
        formErrors: validation.formErrors,
      },
    };
  }

  try {
    const created = await productionCycleService.create(
      validation.data as ProductionCycleInput,
    );

    revalidatePath("/production-cycles");

    return {
      ok: true as const,
      data: created,
    };
  } catch (error) {
    return {
      ok: false as const,
      error: handleActionError(error),
    };
  }
}

/**
 * Update the targeted production cycle
 * @param id id of the cycle
 * @param rawInput data
 * @returns edited cycle
 */
export async function updateProductionCycleAction(
  id: number,
  rawInput: unknown,
) {
  if (!isValidId(id)) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR" as const,
        message: "Identifiant de cycle invalide.",
      },
    };
  }

  const validation = validateWithSchema(updateProductionCycleSchema, rawInput);

  if (!validation.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR" as const,
        message: "Veuillez vérifier les informations saisies.",
        fieldErrors: validation.errors,
        formErrors: validation.formErrors,
      },
    };
  }

  try {
    const updated = await productionCycleService.update(id, validation.data);

    revalidatePath("/production-cycles");
    revalidatePath(`/production-cycles/${id}`);

    return {
      ok: true as const,
      data: updated,
    };
  } catch (error) {
    return {
      ok: false as const,
      error: handleActionError(error),
    };
  }
}

/**
 * Delete or Finalize cycle
 * @param id id of the cycle
 * @returns
 */
export async function deleteProductionCycleAction(id: number) {
  if (!isValidId(id)) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR" as const,
        message: "Identifiant de cycle invalide.",
      },
    };
  }

  try {
    const result = await productionCycleService.delete(id);

    revalidatePath("/production-cycles");
    revalidatePath(`/production-cycles/${id}`);

    if (result.action === "completed") {
      return {
        ok: true as const,
        mode: "archived_as_completed" as const,
        message:
          "Ce cycle possède des données liées : il a été clôturé au lieu d'être supprimé.",
        data: result.cycle,
      };
    }

    return {
      ok: true as const,
      mode: "deleted" as const,
      message: "Cycle supprimé avec succès.",
      id: result.id,
    };
  } catch (error) {
    return {
      ok: false as const,
      error: handleActionError(error),
    };
  }
}
