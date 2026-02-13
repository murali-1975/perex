@echo off
set "PATH=%PATH%;C:\Program Files\nodejs"
call npm uninstall prisma @prisma/client
call npm install prisma@5 @prisma/client@5
