import { IsString, MinLength, MaxLength, IsOptional } from 'class-validator';

export class BecomeOrganizerDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  displayName: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;
}
