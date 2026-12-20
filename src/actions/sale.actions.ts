"use server";

import { createSaleSchema, updateSaleSchema } from "@/lib/validations/sale";
import { formDataToObject } from "@/lib/utils/form-data";
import { validateWithSchema } from "@/lib/validations/validate";
import { SaleServiceError , SaleService} from "@/services/sale.services";
import { revalidatePath } from "next/cache";

function handleActionError(error: unknown) {
  if (error instanceof SaleServiceError) {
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

  console.error("Sale action error:", error);

  return {
    code: "INTERNAL_ERROR",
    message: "Une erreur inattendue est survenue. Veuillez réessayer.",
  };
}

export async function createSaleAction(formData: FormData) {

    const rawData = formDataToObject(formData);
    const validation = validateWithSchema(createSaleSchema, rawData);
    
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

        const created = await SaleService.create(validation.data)

        revalidatePath('/sale')

        return {
            ok: true as const,
            data: created
        }

      } catch (error) {
        return {
            ok: false as const,
            error: handleActionError(error)
        }
        
      }
    
}

export async function updateSaleAction(id: number, rawData: unknown) {

     const validation = validateWithSchema(updateSaleSchema, rawData);
    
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

        const updated = await SaleService.update(id, validation.data)

        revalidatePath('/sale');
        revalidatePath(`/sale/${id}`);

        return {
            ok: true as const,
            data: updated
        }

      } catch (error) {
        return {
            ok: false as const,
            error: handleActionError(error)
        }
        
      }
}