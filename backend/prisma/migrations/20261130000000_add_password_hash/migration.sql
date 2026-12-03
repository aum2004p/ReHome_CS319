-- AddColumn: passwordHash to User table
-- Migration: 20261130000000_add_password_hash

-- Step 1: add column as nullable first (so existing rows don't fail)
ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT;

-- Step 2: fill existing rows with a placeholder hash for 'password123'
-- (bcrypt hash of 'password123', cost factor 10)
UPDATE "User" SET "passwordHash" = '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
WHERE "passwordHash" IS NULL;

-- Step 3: make column NOT NULL
ALTER TABLE "User" ALTER COLUMN "passwordHash" SET NOT NULL;
