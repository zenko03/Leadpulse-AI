# 🐛 Problème d'Injection de Dépendances - LeadPulse Backend

## 📊 État Actuel

### ✅ Ce qui fonctionne
- PostgreSQL est lancé et accessible
- Redis est lancé et accessible  
- Les tables de la base de données sont créées
- Le serveur NestJS démarre sans erreur fatale
- Le workspace de test `ws-test-1` existe dans la DB

### ❌ Le Problème
```
ScrapingController initialized – service injected ? false
```

**`ScrapingService` n'est JAMAIS instancié par NestJS**, donc `this.scrapingService` reste `undefined` dans le contrôleur.

## 🔍 Diagnostic

### Logs observés au démarrage
```
[Nest] 12476  - 28/11/2025 18:31:15     LOG [NestFactory] Starting Nest application...
[Nest] 12476  - 28/11/2025 18:31:15     LOG [InstanceLoader] AppModule dependencies initialized +22ms
[Nest] 12476  - 28/11/2025 18:31:15     LOG [InstanceLoader] BullModule dependencies initialized +0ms
[Bootstrap] 🚀 Server running on http://localhost:3001/api/v1
✅ Redis connected
ScrapingController initialized – service injected ? false
```

**Manquant** : `ScrapingService initialized` (le log qu'on a ajouté dans le constructeur)

### Hypothèses

1. **`@InjectQueue('scraping')` échoue silencieusement**
   - NestJS ne peut pas injecter la queue Bull
   - Possible conflit entre `BullModule.forRoot()` dans `AppModule` et `BullModule.registerQueue()` dans `ScrapingModule`

2. **`ScrapingRepository` ne peut pas être instancié**
   - Problème avec l'import `@/config/database.config`
   - Le client Prisma n'est pas accessible

3. **Dépendance circulaire cachée**
   - Entre `ScrapingService`, `ScrapingRepository`, `ScrapingGateway`, `ScrapingProcessor`

## 🔧 Solutions à Tester

### Solution 1: Simplifier ScrapingService (TEST)

Créer temporairement un `ScrapingService` minimal sans dépendances pour isoler le problème :

```typescript
import { Injectable } from '@nestjs/common';

@Injectable()
export class ScrapingService {
    constructor() {
        console.log('✅ ScrapingService initialized (MINIMAL VERSION)');
    }

    async createScrapingJob(dto: any) {
        return { message: 'Test OK', dto };
    }

    async listJobs(workspaceId: string, limit: number) {
        return [];
    }

    async getJobStatus(jobId: string) {
        return { id: jobId, status: 'TEST' };
    }

    async getJobResults(jobId: string) {
        return { jobId, leads: [] };
    }
}
```

Si ça fonctionne → le problème vient des dépendances (`@InjectQueue` ou `ScrapingRepository`)

### Solution 2: Vérifier BullModule

Dans `AppModule`, vérifier que `BullModule.forRoot()` est bien configuré :

```typescript
BullModule.forRoot({
    redis: {
        host: 'localhost',  // Hardcoder pour tester
        port: 6379,
        password: '',
    },
}),
```

### Solution 3: Exporter/Importer les providers correctement

S'assurer que tous les providers nécessaires sont bien dans `ScrapingModule` :

```typescript
@Module({
    imports: [
        BullModule.registerQueue({
            name: 'scraping',
        }),
    ],
    controllers: [ScrapingController],
    providers: [
        ScrapingService,
        ScrapingRepository,
        ScrapingGateway,
        ScrapingProcessor,
        UniversalScraperProvider,
        ProxyProvider,
        OpenAIProvider,
    ],
    exports: [ScrapingService, ScrapingGateway],
})
```

### Solution 4: Vérifier les logs NestJS au démarrage

Lancer avec plus de verbosité :
```bash
npm run dev 2>&1 | Select-String -Pattern "error|Error|ERROR|warn|Warn|WARN"
```

## 📝 Prochaines Étapes

1. **Tester avec ScrapingService minimal** (Solution 1)
2. Si ça marche → réintroduire les dépendances une par une
3. Si ça ne marche pas → problème de configuration de module NestJS

## 🆘 Commandes Utiles

### Redémarrer proprement
```powershell
taskkill /F /IM node.exe
npm run dev
```

### Tester l'API
```powershell
Invoke-RestMethod -Uri "http://localhost:3001/api/v1/scraping/jobs?workspaceId=ws-test-1" -Method Get
```

### Vérifier les services Docker
```powershell
docker ps
docker logs leadpulse_postgres
docker logs leadpulse_redis
```
