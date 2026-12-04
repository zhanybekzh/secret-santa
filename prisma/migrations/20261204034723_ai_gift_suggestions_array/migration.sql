-- AlterTable
ALTER TABLE "Participant" DROP COLUMN "aiGiftSuggestion",
ADD COLUMN     "aiGiftSuggestions" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
