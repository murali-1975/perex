@echo off
set "PATH=%PATH%;C:\Program Files\nodejs"
call npx prisma generate
call npx prisma db push
