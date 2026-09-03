import { IsEmail, IsOptional, IsString, Matches, MinLength } from "class-validator";

const strongPasswordMessage = "Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.";

export class SignupDto {
  @IsString() companyName!: string;
  @IsString() fullName!: string;
  @IsEmail() businessEmail!: string;
  @IsOptional() @IsString() department?: string;
  @IsOptional() @IsString() mobileNumber?: string;
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, { message: strongPasswordMessage })
  password!: string;
}

export class LoginDto {
  @IsEmail() businessEmail!: string;
  @IsString() password!: string;
}

export class RefreshDto {
  @IsString() refreshToken!: string;
}

export class ForgotPasswordDto {
  @IsEmail() businessEmail!: string;
}

export class ResetPasswordDto {
  @IsString() token!: string;
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, { message: strongPasswordMessage })
  newPassword!: string;
}

export class GoogleAuthDto {
  @IsString() idToken!: string;
}
