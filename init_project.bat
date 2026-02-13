@echo off
set "PATH=%PATH%;C:\Program Files\nodejs"
call npx tailwindcss init -p
call npx prisma init --datasource-provider sqlite
if not exist "src\components" mkdir src\components
if not exist "src\lib" mkdir src\lib
