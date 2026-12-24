
import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";

import {
  createDailyLogAction,
  updateDailyLogAction,
} from "../../actions/daily-log.actions";

import { dailyLogService } from "../../services/daily-log.services";
import { formDataToObject } from "../../lib/utils/form-data";
import { validateWithSchema } from "../../lib/validations/validate";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("../../lib/utils/form-data", () => ({
  formDataToObject: vi.fn(),
}));

vi.mock("../../lib/validations/validate", () => ({
  validateWithSchema: vi.fn(),
}));

describe("DailyLog Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createDailyLogAction", () => {
    it("should create a daily log successfully", async () => {
      const input = {
        cycleId: 1,
        deathCount: 2,
        feedKg: 10,
      };

      const created = { id: 1, ...input };

      vi.mocked(formDataToObject).mockReturnValue(input);
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(dailyLogService, "create").mockResolvedValue(created as never);

      const result = await createDailyLogAction(new FormData());

      expect(result.ok).toBe(true);
      expect(dailyLogService.create).toHaveBeenCalledWith(input);
      expect(revalidatePath).toHaveBeenCalledWith("/daily-log");
    });

    it("should reject invalid data", async () => {
      vi.mocked(formDataToObject).mockReturnValue({});
      vi.mocked(validateWithSchema).mockReturnValue({
        success: false,
        errors: {},
        formErrors: ["Invalid data"],
      } as never);

      const result = await createDailyLogAction(new FormData());

      expect(result.ok).toBe(false);
      expect(dailyLogService.create).not.toHaveBeenCalled();
    });

    it("should return an error when the service fails", async () => {
      const input = { cycleId: 1 };

      vi.mocked(formDataToObject).mockReturnValue(input);
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(dailyLogService, "create").mockRejectedValue(
        new Error("Unexpected error"),
      );

      const result = await createDailyLogAction(new FormData());

      expect(result.ok).toBe(false);
    });
  });

  describe("updateDailyLogAction", () => {
    it("should update a daily log successfully", async () => {
      const input = { deathCount: 3 };
      const updated = { id: 1, deathCount: 3 };

      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(dailyLogService, "update").mockResolvedValue(updated as never);

      const result = await updateDailyLogAction(1, input);

      expect(result.ok).toBe(true);
      expect(dailyLogService.update).toHaveBeenCalledWith(1, input);
      expect(revalidatePath).toHaveBeenCalledWith("/daily-log");
      expect(revalidatePath).toHaveBeenCalledWith("/daily-log/1");
    });

    it("should reject invalid data", async () => {
      vi.mocked(validateWithSchema).mockReturnValue({
        success: false,
        errors: {},
        formErrors: ["Invalid data"],
      } as never);

      const result = await updateDailyLogAction(1, {});

      expect(result.ok).toBe(false);
      expect(dailyLogService.update).not.toHaveBeenCalled();
    });

    it("should return an error when the service fails", async () => {
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: { deathCount: 3 },
      } as never);

      vi.spyOn(dailyLogService, "update").mockRejectedValue(
        new Error("Unexpected error"),
      );

      const result = await updateDailyLogAction(1, { deathCount: 3 });

      expect(result.ok).toBe(false);
    });
  });
});
