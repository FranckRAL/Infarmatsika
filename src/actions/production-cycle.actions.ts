"use server";

import { revalidatePath } from "next/cache";
import { formDataToObject } from "@/lib/utils/form-data";
import {
  productionCycleSchema,
  type ProductionCycleInput,
} from "@/lib/validations/production-cycle";
import { validateWithSchema } from "@/lib/validations/validate";
import { productionCycleService } from "@/services/production-cycle.services";

const updateProductionCycleSchema = productionCycleSchema.partial();

export async function createProductionCycleAction(formData: FormData) {
  const rawObject = formDataToObject<Record<string, unknown>>(formData);
  const validation = validateWithSchema(productionCycleSchema, rawObject);

  if (!validation.success) {
    return {
      ok: false as const,
      errors: validation.errors,
      formErrors: validation.formErrors,
    };
  }

  const created = await productionCycleService.create(validation.data);
  
  revalidatePath("/production-cycles");

  return {
    ok: true as const,
    data: created,
  };
}

export async function updateProductionCycleAction(
  id: number,
  rawInput: unknown,
) {
  const validation = validateWithSchema(updateProductionCycleSchema, rawInput);

  if (!validation.success) {
    return {
      ok: false as const,
      errors: validation.errors,
      formErrors: validation.formErrors,
    };
  }

  const updated = await productionCycleService.update(id, validation.data);

  revalidatePath("/production-cycles");
  revalidatePath(`/production-cycles/${id}`);

  return {
    ok: true as const,
    data: updated,
  };
}

export async function deleteProductionCycleAction(id: number) {
  const result = await productionCycleService.delete(id);
  revalidatePath("/production-cycles");

  if (result.action === "completed") {
    return {
      ok: true as const,
      mode: "archived_as_completed" as const,
      message:
        "Ce cycle possède déjà des données liées : il a été clôturé (COMPLETED) au lieu d'être supprimé.",
      data: result.cycle,
    };
  }

  return {
    ok: true as const,
    mode: "deleted" as const,
    message: "Cycle successfully deleted",
    id: result.id,
  };
}