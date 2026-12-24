
import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";

import {
  createSaleAction,
  updateSaleAction,
} from "../../actions/sale.actions";

import { SaleService } from "../../services/sale.services";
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

describe("Sale Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createSaleAction", () => {
    it("should create a sale successfully", async () => {
      const input = {
        cycleId: 1,
        quantity: 20,
        unitPrice: 15000,
      };

      const created = { id: 1, ...input, totalAmount: 300000 };

      vi.mocked(formDataToObject).mockReturnValue(input);
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(SaleService, "create").mockResolvedValue(created as never);

      const result = await createSaleAction(new FormData());

      expect(result.ok).toBe(true);
      expect(SaleService.create).toHaveBeenCalledWith(input);
      expect(revalidatePath).toHaveBeenCalledWith("/sale");
    });

    it("should reject invalid data", async () => {
      vi.mocked(formDataToObject).mockReturnValue({});
      vi.mocked(validateWithSchema).mockReturnValue({
        success: false,
        errors: {},
        formErrors: ["Invalid data"],
      } as never);

      const result = await createSaleAction(new FormData());

      expect(result.ok).toBe(false);
      expect(SaleService.create).not.toHaveBeenCalled();
    });

    it("should return an error when the service fails", async () => {
      const input = { cycleId: 1 };

      vi.mocked(formDataToObject).mockReturnValue(input);
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(SaleService, "create").mockRejectedValue(
        new Error("Unexpected error"),
      );

      const result = await createSaleAction(new FormData());

      expect(result.ok).toBe(false);
    });
  });

  describe("updateSaleAction", () => {
    it("should update a sale successfully", async () => {
      const input = { quantity: 30 };
      const updated = { id: 1, quantity: 30, totalAmount: 450000 };

      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(SaleService, "update").mockResolvedValue(updated as never);

      const result = await updateSaleAction(1, input);

      expect(result.ok).toBe(true);
      expect(SaleService.update).toHaveBeenCalledWith(1, input);
      expect(revalidatePath).toHaveBeenCalledWith("/sale");
      expect(revalidatePath).toHaveBeenCalledWith("/sale/1");
    });

    it("should reject invalid data", async () => {
      vi.mocked(validateWithSchema).mockReturnValue({
        success: false,
        errors: {},
        formErrors: ["Invalid data"],
      } as never);

      const result = await updateSaleAction(1, {});

      expect(result.ok).toBe(false);
      expect(SaleService.update).not.toHaveBeenCalled();
    });

    it("should return an error when the service fails", async () => {
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: { quantity: 30 },
      } as never);

      vi.spyOn(SaleService, "update").mockRejectedValue(
        new Error("Unexpected error"),
      );

      const result = await updateSaleAction(1, { quantity: 30 });

      expect(result.ok).toBe(false);
    });
  });
});
