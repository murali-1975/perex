@echo off
set "PATH=%PATH%;C:\Program Files\nodejs"
call .\node_modules\.bin\prisma generate
if %errorlevel% neq 0 exit /b %errorlevel%
call npx tsx prisma/seed.ts
