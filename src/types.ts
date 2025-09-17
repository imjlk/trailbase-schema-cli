/**
 * Shared types for TrailBase CLI
 */

export interface CLIConfig {
  configPath: string;
  outputDir: string;
  verbose: boolean;
}

export interface TableInfo {
  name: string;        // API name (e.g., "AdministrativeDistricts")  
  tableName: string;   // Database table name (e.g., "administrative_districts")
}

export interface SchemaConfig {
  file: string;
  tableName: string;
  mode: string;
  typeName: string;
}