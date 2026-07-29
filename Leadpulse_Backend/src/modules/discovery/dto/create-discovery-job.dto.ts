import { IsString, IsEnum, IsOptional, IsNumber, Min, Max, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export enum DiscoveryMode {
    SINGLE = 'single',           // Trouver un seul compte/store
    BULK = 'bulk-discovery',     // Découverte automatique en masse
}

export enum DiscoveryPlatform {
    SHOPIFY = 'shopify',
    TIKTOK = 'tiktok',
    INSTAGRAM = 'instagram',
}

export class DiscoveryFiltersDto {
    @IsOptional()
    @IsNumber()
    @Min(0)
    minFollowers?: number;

    @IsOptional()
    @IsNumber()
    @Max(10000000)
    maxFollowers?: number;

    @IsOptional()
    @IsBoolean()
    hasEmail?: boolean;

    @IsOptional()
    @IsBoolean()
    isVerified?: boolean;

    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsString()
    location?: string;
}

export class CreateDiscoveryJobDto {
    @IsString()
    workspaceId: string;

    @IsString()
    query: string; // "Nike", "nike.com", "@nike", "https://nike.myshopify.com", "Fitness influencers"

    @IsEnum(DiscoveryPlatform)
    platform: DiscoveryPlatform;

    @IsEnum(DiscoveryMode)
    mode: DiscoveryMode;

    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(1000)
    targetCount?: number; // Pour bulk mode

    @IsOptional()
    @ValidateNested()
    @Type(() => DiscoveryFiltersDto)
    filters?: DiscoveryFiltersDto;
}
