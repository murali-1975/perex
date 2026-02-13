@echo off
set "PATH=%PATH%;C:\Program Files\nodejs"
call npx tsx prisma/seed.ts
