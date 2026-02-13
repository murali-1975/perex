@echo off
echo Running Prisma migration to add authentication...
npx prisma migrate dev --name add_auth
echo.
echo Migration complete!
pause
