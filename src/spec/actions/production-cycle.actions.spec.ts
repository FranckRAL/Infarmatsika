
import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";

import {
  createProductionCycleAction,
  updateProductionCycleAction,
  deleteProductionCycleAction,
} from "../../actions/production-cycle.actions";

import { productionCycleService } from "../../services/production-cycle.services";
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

describe("ProductionCycle Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createProductionCycleAction", () => {
    it("should create a production cycle successfully", async () => {
      const input = {
        name: "Cycle 1",
        initialQuantity: 100,
      };

      const created = { id: 1, ...input };

      vi.mocked(formDataToObject).mockReturnValue(input);
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(productionCycleService, "create").mockResolvedValue(created as never);

      const result = await createProductionCycleAction(new FormData());

      expect(result.ok).toBe(true);
      expect(productionCycleService.create).toHaveBeenCalledWith(input);
      expect(revalidatePath).toHaveBeenCalledWith("/production-cycles");
    });

    it("should return validation error when input is invalid", async () => {
      vi.mocked(formDataToObject).mockReturnValue({});
      vi.mocked(validateWithSchema).mockReturnValue({
        success: false,
        errors: { name: ["Required"] },
        formErrors: [],
      } as never);

      const result = await createProductionCycleAction(new FormData());

      expect(result.ok).toBe(false);
      expect(productionCycleService.create).not.toHaveBeenCalled();
    });

    it("should return internal error when service fails unexpectedly", async () => {
      vi.mocked(formDataToObject).mockReturnValue({});
      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: {},
      } as never);

      vi.spyOn(productionCycleService, "create").mockRejectedValue(
        new Error("Database error"),
      );

      const result = await createProductionCycleAction(new FormData());

      expect(result.ok).toBe(false);
    });
  });

  describe("updateProductionCycleAction", () => {
    it("should update a production cycle successfully", async () => {
      const input = { name: "Updated cycle" };
      const updated = { id: 1, name: "Updated cycle" };

      vi.mocked(validateWithSchema).mockReturnValue({
        success: true,
        data: input,
      } as never);

      vi.spyOn(productionCycleService, "update").mockResolvedValue(updated as never);

      const result = await updateProductionCycleAction(1, input);

      expect(result.ok).toBe(true);
      expect(productionCycleService.update).toHaveBeenCalledWith(1, input);
      expect(revalidatePath).toHaveBeenCalledWith("/production-cycles");
      expect(revalidatePath).toHaveBeenCalledWith("/production-cycles/1");
    });

    it("should reject an invalid ID", async () => {
      const result = await updateProductionCycleAction(0, {});

      expect(result.ok).toBe(false);
      expect(productionCycleService.update).not.toHaveBeenCalled();
    });

    it("should return validation error for invalid data", async () => {
      vi.mocked(validateWithSchema).mockReturnValue({
        success: false,
        errors: {},
        formErrors: ["Invalid data"],
      } as never);

      const result = await updateProductionCycleAction(1, {});

      expect(result.ok).toBe(false);
      expect(productionCycleService.update).not.toHaveBeenCalled();
    });
  });

  describe("deleteProductionCycleAction", () => {
    it("should delete a production cycle successfully", async () => {
      vi.spyOn(productionCycleService, "delete").mockResolvedValue({
        action: "deleted",
        id: 1,
      } as never);

      const result = await deleteProductionCycleAction(1);

      expect(result.ok).toBe(true);
      expect(productionCycleService.delete).toHaveBeenCalledWith(1);
      expect(revalidatePath).toHaveBeenCalledWith("/production-cycles");
      expect(revalidatePath).toHaveBeenCalledWith("/production-cycles/1");
    });

    it("should archive a cycle containing history", async () => {
      vi.spyOn(productionCycleService, "delete").mockResolvedValue({
        action: "completed",
        cycle: { id: 1, status: "COMPLETED" },
        reason: "HAS_ASSOCIATED_RECORDS",
      } as never);

      const result = await deleteProductionCycleAction(1);

      expect(result.ok).toBe(true);
      expect(productionCycleService.delete).toHaveBeenCalledWith(1);
    });

    it("should reject an invalid ID", async () => {
      const result = await deleteProductionCycleAction(-1);

      expect(result.ok).toBe(false);
      expect(productionCycleService.delete).not.toHaveBeenCalled();
    });
  });
});
