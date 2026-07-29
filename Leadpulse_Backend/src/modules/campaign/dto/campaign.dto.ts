import { IsString, IsOptional, IsEnum, IsInt, Min } from 'class-validator';
import { CampaignStatus } from '@prisma/client';

export class CreateCampaignDto {
    @IsString()
    name: string;

    @IsEnum(CampaignStatus)
    @IsOptional()
    status?: CampaignStatus;
}

export class UpdateCampaignDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsEnum(CampaignStatus)
    @IsOptional()
    status?: CampaignStatus;

    @IsInt()
    @Min(0)
    @IsOptional()
    sent?: number;

    @IsInt()
    @Min(0)
    @IsOptional()
    opened?: number;

    @IsInt()
    @Min(0)
    @IsOptional()
    replied?: number;
}
