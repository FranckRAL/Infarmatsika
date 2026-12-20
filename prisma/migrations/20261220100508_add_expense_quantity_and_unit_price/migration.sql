/*
  Warnings:

  - You are about to drop the column `amount` on the `Expense` table. All the data in the column will be lost.
  - Added the required column `quantity` to the `Expense` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalAmount` to the `Expense` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unit` to the `Expense` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unitPrice` to the `Expense` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Expense" DROP COLUMN "amount",
ADD COLUMN     "quantity" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "totalAmount" INTEGER NOT NULL,
ADD COLUMN     "unit" TEXT NOT NULL,
ADD COLUMN     "unitPrice" INTEGER NOT NULL;
