"use server";

import {
  ExpenseService,
  ExpenseServiceError,
} from "@/services/expense.services";
import { formDataToObject } from "@/lib/utils/form-data";
import { validateWithSchema } from "@/lib/validations/validate";
import {
  createExpenseSchema,
  updateExpenseSchema,
} from "@/lib/validations/expense";
import { revalidatePath } from "next/cache";

function handleActionError(error: unknown) {
  if (error instanceof ExpenseServiceError) {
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

  console.error("Expense action error:", error);

  return {
    code: "INTERNAL_ERROR",
    message: "Une erreur inattendue est survenue. Veuillez réessayer.",
  };
}

export async function createExpenseAction(formData: FormData) {
  const rawData = formDataToObject(formData);
  const validation = validateWithSchema(createExpenseSchema, rawData);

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
    const created = await ExpenseService.create(validation.data);

    revalidatePath("/expense");
    revalidatePath(`/expense/${created.id}`);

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

export async function updateExpenseAction(id: number, rawData: unknown) {
  const validation = validateWithSchema(updateExpenseSchema, rawData);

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
    const updatedExpense = await ExpenseService.update(id, validation.data);

    revalidatePath("/expense");
    revalidatePath(`/expense/${id}`);

    return {
      ok: true as const,
      data: updatedExpense,
    };
  } catch (error) {
    return {
      ok: false as const,
      error: handleActionError(error),
    };
  }
}
