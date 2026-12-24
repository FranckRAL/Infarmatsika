
import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";

import {
  createExpenseAction,
  updateExpenseAction,
} from "../../actions/expense.actions";

import { ExpenseService } from "../../services/expense.services";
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

describe("Expense Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createExpenseAction", () => {
    it("should create an expense successfully", async () => {
      const input = {
        cycleId: 1,
        quantity: 10,
        unit: "kg",
        unitPrice: 5000,
      };

      const created = { id: 1, ...input, totalAmount: 50000 };

      vi.mocked(formDataToObject).mockReturnValue(input);
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(ExpenseService, "create").mockResolvedValue(created as never);

      const result = await createExpenseAction(new FormData());

      expect(result.ok).toBe(true);
      expect(ExpenseService.create).toHaveBeenCalledWith(input);
      expect(revalidatePath).toHaveBeenCalledWith("/expense");
      expect(revalidatePath).toHaveBeenCalledWith("/expense/1");
    });

    it("should reject invalid data", async () => {
      vi.mocked(formDataToObject).mockReturnValue({});
      vi.mocked(validateWithSchema).mockReturnValue({
        success: false,
        errors: {},
        formErrors: ["Invalid data"],
      } as never);

      const result = await createExpenseAction(new FormData());

      expect(result.ok).toBe(false);
      expect(ExpenseService.create).not.toHaveBeenCalled();
    });

    it("should return an error when the service fails", async () => {
      const input = { cycleId: 1 };

      vi.mocked(formDataToObject).mockReturnValue(input);
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(ExpenseService, "create").mockRejectedValue(
        new Error("Unexpected error"),
      );

      const result = await createExpenseAction(new FormData());

      expect(result.ok).toBe(false);
    });
  });

  describe("updateExpenseAction", () => {
    it("should update an expense successfully", async () => {
      const input = { quantity: 20 };
      const updated = { id: 1, quantity: 20, totalAmount: 100000 };

      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(ExpenseService, "update").mockResolvedValue(updated as never);

      const result = await updateExpenseAction(1, input);

      expect(result.ok).toBe(true);
      expect(ExpenseService.update).toHaveBeenCalledWith(1, input);
    });

    it("should reject invalid data", async () => {
      vi.mocked(validateWithSchema).mockReturnValue({
        success: false,
        errors: {},
        formErrors: ["Invalid data"],
      } as never);

      const result = await updateExpenseAction(1, {});

      expect(result.ok).toBe(false);
      expect(ExpenseService.update).not.toHaveBeenCalled();
    });

    it("should return an error when the service fails", async () => {
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: { quantity: 20 },
      } as never);

      vi.spyOn(ExpenseService, "update").mockRejectedValue(
        new Error("Unexpected error"),
      );

      const result = await updateExpenseAction(1, { quantity: 20 });

      expect(result.ok).toBe(false);
    });
  });
});
