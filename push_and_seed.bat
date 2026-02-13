@echo off
set "PATH=%PATH%;C:\Program Files\nodejs"
call npx prisma db push
call npx tsx prisma/seed.ts
