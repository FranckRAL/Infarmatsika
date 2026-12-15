import {prisma} from '@/lib/prisma'

const test = async () => {
    const result = await prisma.$queryRaw`SELECT 1;`
    console.log(result)
}

test()