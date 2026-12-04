-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('USD', 'KZT');

-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "budgetCurrency" "Currency" NOT NULL DEFAULT 'USD';
