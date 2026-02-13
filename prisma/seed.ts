import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    // 1. Ensure a user exists to attach data to
    const user = await prisma.user.upsert({
        where: { email: 'demo@perex.com' },
        update: {},
        create: {
            email: 'demo@perex.com',
            name: 'Demo User',
        }
    });

    console.log(`Seeding data for user: ${user.email}`);

    const modes = ['GPAY', 'CASH', 'CREDIT CARD'];
    for (const mode of modes) {
        await prisma.expenseMode.upsert({
            where: {
                name_userId: {
                    name: mode,
                    userId: user.id
                }
            },
            update: {},
            create: {
                name: mode,
                userId: user.id
            },
        });
    }

    const categories = [
        { name: 'Living Expense', subCategories: ['House Maintenance', 'Food', 'Grocery', 'Utility-Fuel', 'Health - Hospital', 'Laundry', 'Vehicle - Maintanence'] },
        { name: 'Lifestyle Expense', subCategories: ['Gift', 'Eating Out', 'Travel -Commute', 'Spirtual'] },
    ];

    for (const cat of categories) {
        const category = await prisma.category.upsert({
            where: {
                name_userId: {
                    name: cat.name,
                    userId: user.id
                }
            },
            update: {},
            create: {
                name: cat.name,
                userId: user.id
            },
        });

        for (const sub of cat.subCategories) {
            await prisma.subCategory.upsert({
                where: {
                    name_categoryId: {
                        name: sub,
                        categoryId: category.id
                    }
                },
                update: {},
                create: {
                    name: sub,
                    categoryId: category.id
                },
            });
        }
    }

    // Add some mock expenses
    const expenseMode = await prisma.expenseMode.findFirst({ where: { userId: user.id } });
    const cat = await prisma.category.findFirst({ where: { name: 'Living Expense', userId: user.id } });

    if (expenseMode && cat) {
        // Check if we already have expenses to avoid duplicates on re-seed
        const existingExpense = await prisma.expense.findFirst({ where: { userId: user.id } });
        if (!existingExpense) {
            await prisma.expense.create({
                data: {
                    amount: 500,
                    details: 'Initial Seed Expense',
                    date: new Date(),
                    categoryId: cat.id,
                    modeId: expenseMode.id,
                    userId: user.id
                }
            });
        }
    }

    console.log('Seeding complete.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
