@echo off
set "PATH=%PATH%;C:\Program Files\nodejs"
echo Cleaning up...
if exist node_modules rmdir /s /q node_modules
if exist .next rmdir /s /q .next
if exist package-lock.json del package-lock.json
echo Installing dependencies...
call npm install
if %errorlevel% neq 0 exit /b %errorlevel%
echo Generating Prisma Client...
call npx prisma generate
if %errorlevel% neq 0 exit /b %errorlevel%
echo Seeding...
call npx tsx prisma/seed.ts
