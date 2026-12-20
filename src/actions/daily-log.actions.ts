"use server";

import { dailyLogService } from "@/services/daily-log.services";
import { validateWithSchema } from "@/lib/validations/validate";
import { formDataToObject } from "@/lib/utils/form-data";
import { revalidatePath } from "next/cache";
import {
  createDailyLogSchema,
  updateDailyLogSchema,
} from "@/lib/validations/daily-log";

import { DailyLogServiceError } from "@/services/daily-log.services";

function handleActionError(error: unknown) {
  if (error instanceof DailyLogServiceError) {
    return {
      code: error.code,
      message: error.message,
    };
  }

  return {
    code: "INTERNAL_ERROR",
    message: "An unexpected error occurred.",
  };
}

export async function createDailyLogAction(formData: FormData) {
  const rawData = formDataToObject<Record<string, unknown>>(formData);

  const validation = validateWithSchema(createDailyLogSchema, rawData);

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
    const created = await dailyLogService.create(validation.data);

    revalidatePath("/daily-log");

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

export async function updateDailyLogAction(id: number, rawInput: unknown) {

  const validation = validateWithSchema(updateDailyLogSchema, rawInput);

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
    const updatedDailyLog = await dailyLogService.update(id, validation.data);

    revalidatePath("/daily-log");
    revalidatePath(`/daily-log/${id}`);

    return {
      ok: true as const,
      data: updatedDailyLog
    };
  } catch (error) {
    return {
      ok: false as const,
      error: handleActionError(error),
    };
  }
}
