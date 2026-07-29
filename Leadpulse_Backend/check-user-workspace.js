const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUser() {
  try {
    const user = await prisma.user.findUnique({
      where: { email: 'test@gmail.com' },
      include: {
        workspaces: {
          include: {
            workspace: true
          }
        }
      }
    });

    if (!user) {
      console.log('❌ Utilisateur test@gmail.com non trouvé');
      return;
    }

    console.log('\n✅ Utilisateur trouvé:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Créé le: ${user.createdAt}`);
    
    if (user.workspaces.length > 0) {
      console.log('\n📁 Workspaces:');
      user.workspaces.forEach(member => {
        console.log(`   - Workspace ID: ${member.workspaceId}`);
        console.log(`     Nom: ${member.workspace.name}`);
        console.log(`     Rôle: ${member.role}`);
      });
    } else {
      console.log('\n⚠️  Aucun workspace associé à cet utilisateur!');
    }

  } catch (error) {
    console.error('Erreur:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();
