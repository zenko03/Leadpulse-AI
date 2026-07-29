# Guide d'Injection de Dépendances NestJS

## 🔧 Problème rencontré

Les services ne s'injectaient pas correctement dans les contrôleurs, causant des erreurs `Cannot read properties of undefined`.

## ✅ Solution : Utiliser @Inject() explicitement

### ❌ Ancienne méthode (peut échouer)
```typescript
@Injectable()
export class MyService {
    constructor(
        private readonly myRepository: MyRepository,
        private readonly jwtService: JwtService,
    ) {}
}
```

### ✅ Nouvelle méthode recommandée
```typescript
import { Injectable, Inject } from '@nestjs/common';

@Injectable()
export class MyService {
    constructor(
        @Inject(MyRepository) private readonly myRepository: MyRepository,
        @Inject(JwtService) private readonly jwtService: JwtService,
    ) {
        // Logs de vérification
        console.log('✅ MyService initialized');
        console.log('   - MyRepository:', !!this.myRepository);
        console.log('   - JwtService:', !!this.jwtService);
    }
}
```

## 📋 Checklist pour chaque nouveau service

### 1. **Utiliser @Inject() pour TOUS les paramètres**
```typescript
constructor(
    @Inject(ServiceA) private serviceA: ServiceA,
    @Inject(ServiceB) private serviceB: ServiceB,
)
```

### 2. **Vérifier le module**
```typescript
@Module({
    imports: [/* Modules nécessaires */],
    providers: [
        MyService,        // ✅ Déclaré ici
        MyRepository,     // ✅ Toutes les dépendances aussi
    ],
    exports: [MyService], // ✅ Exporté si utilisé ailleurs
})
```

### 3. **Utiliser l'instance Prisma partagée**
```typescript
// ❌ NE PAS FAIRE
const prisma = new PrismaClient();

// ✅ FAIRE
import { prisma } from '@/config/database.config';
```

### 4. **Logs de débogage dans le constructeur**
```typescript
constructor(@Inject(MyDep) private myDep: MyDep) {
    console.log('✅ Service initialized');
    console.log('   - MyDep available:', !!this.myDep);
}
```

## 🎯 Template pour nouveau service

```typescript
import { Injectable, Inject } from '@nestjs/common';
import { OtherService } from './other.service';

@Injectable()
export class NewService {
    constructor(
        @Inject(OtherService) private readonly otherService: OtherService,
    ) {
        console.log('✅ NewService initialized');
        console.log('   - OtherService:', !!this.otherService);
    }

    async myMethod() {
        return this.otherService.doSomething();
    }
}
```

## 🎯 Template pour nouveau contrôleur

```typescript
import { Controller, Get, Inject } from '@nestjs/common';
import { MyService } from './my.service';

@Controller('my-resource')
export class MyController {
    constructor(
        @Inject(MyService) private readonly myService: MyService,
    ) {
        console.log('🏗️ MyController initialized');
        console.log('   - MyService:', !!this.myService);
    }

    @Get()
    async getData() {
        return this.myService.getData();
    }
}
```

## 🎯 Template pour nouveau module

```typescript
import { Module } from '@nestjs/common';
import { MyController } from './my.controller';
import { MyService } from './my.service';
import { MyRepository } from './my.repository';

@Module({
    imports: [
        // Modules externes nécessaires
    ],
    controllers: [MyController],
    providers: [
        MyService,
        MyRepository,
    ],
    exports: [
        MyService, // Exporter si utilisé dans d'autres modules
    ],
})
export class MyModule {}
```

## 📌 Règles d'or

1. **TOUJOURS** utiliser `@Inject()` explicitement
2. **TOUJOURS** vérifier les logs au démarrage
3. **JAMAIS** créer de nouvelles instances de services (`new MyService()`)
4. **TOUJOURS** utiliser l'instance Prisma partagée
5. **TOUJOURS** déclarer les providers dans le module

## 🔍 Débogage

Si un service est `undefined`:

1. Vérifier les logs de constructeur
2. Vérifier que le provider est dans `providers: []` du module
3. Vérifier que `@Inject()` est utilisé
4. Vérifier qu'il n'y a pas de circular dependency
5. Redémarrer le serveur avec `npm run dev`

---

**Note**: Ces règles garantissent une injection de dépendances fiable dans tous les cas.
