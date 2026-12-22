import { PrismaNeon } from '@prisma/adapter-neon'
import { Pool } from '@neondatabase/serverless'
import { PrismaClient } from '@prisma/client'

export const withPrisma = async <T>(
  operation: (prisma: PrismaClient) => Promise<T>
): Promise<T> => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const adapter = new PrismaNeon(pool)
  const prisma = new PrismaClient({ adapter })

  try {
    return await operation(prisma)
  } finally {
    await prisma.$disconnect()
  }
}