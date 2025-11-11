import { PrismaClient, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  const hashedPassword = await bcrypt.hash('123456', 10);

  const users = [
    {
      email: 'joao@example.com',
      name: 'João Silva',
      password: hashedPassword,
      cpf: '12345678900',
      balance: new Prisma.Decimal(1000.0),
    },
    {
      email: 'maria@example.com',
      name: 'Maria Santos',
      password: hashedPassword,
      cpf: '98765432100',
      balance: new Prisma.Decimal(500.0),
    },
    {
      email: 'pedro@example.com',
      name: 'Pedro Oliveira',
      password: hashedPassword,
      cpf: '11122233344',
      balance: new Prisma.Decimal(0.0),
    },
  ];

  console.log('👤 Criando usuários...');
  for (const userData of users) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: userData,
    });
    console.log(`✅ Usuário criado: ${user.name} (${user.email})`);
  }

  console.log('✅ Seed concluído com sucesso!');
  console.log('\n📝 Credenciais de teste:');
  console.log('Email: joao@example.com | Senha: 123456');
  console.log('Email: maria@example.com | Senha: 123456');
  console.log('Email: pedro@example.com | Senha: 123456');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

