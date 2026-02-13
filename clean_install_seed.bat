@echo off
set "PATH=%PATH%;C:\Program Files\nodejs"
rmdir /s /q node_modules
del package-lock.json
call npm install
call npx prisma generate
call npx tsx prisma/seed.ts
