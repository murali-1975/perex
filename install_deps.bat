@echo off
set "PATH=%PATH%;C:\Program Files\nodejs"
call npm install tailwindcss @tailwindcss/postcss postcss autoprefixer lucide-react recharts clsx tailwind-merge date-fns @prisma/client
call npm install -D prisma
