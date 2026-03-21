const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash('serang48', 10);
    const campus = await prisma.campus.findFirst();

    if (!campus) {
        console.log('No campus found. Skipping.');
        return;
    }

    const user = await prisma.user.create({
        data: {
            email: 'segora@segora.id',
            password: hashedPassword,
            fullName: 'Admin Segora',
            phone: '081234567891',
            campusId: campus.id,
            isVerified: true,
            isAdmin: true,
            verifiedBadge: 'admin',
            bio: 'Admin Official Segora',
        },
    });
    console.log('Account created successfully: ', user.email);
}

main().catch(console.error).finally(() => prisma.$disconnect());
