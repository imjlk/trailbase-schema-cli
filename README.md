# trailbase-schema-cli

Extract JSON schemas and generate TypeScript types from TrailBase projects using the TrailBase CLI

## 🎯 Overview

A tool that automatically extracts JSON schemas based on the config.textproto file in TrailBase projects and generates TypeScript types using quicktype (via TrailBase CLI).

## ✨ Key Features

- ⚙️ **Automatic Schema Discovery**: Automatically parses record_apis from `config.textproto`
- 🐳 **Flexible Execution**: Automatically selects between TrailBase CLI or Docker
- 🎯 **Type Generation**: Automatically generates TypeScript types based on quicktype
- 🔄 **Batch Processing**: Executes the entire pipeline at once
- 📦 **Project Independent**: Can be used universally across TrailBase projects

## 🚀 Installation

```bash
# Install as a dev dependency
npm add -d trailbase-schema-cli

# Or install globally
npm add -g trailbase-schema-cli
```

## 📋 Usage

### Command List

```bash
# Execute the entire pipeline (recommended)
trailbase-schema-cli build

# Extract schemas only
trailbase-schema-cli extract-schemas

# Generate types only (requires existing schema files)
trailbase-schema-cli generate-types

# Initialize project
trailbase-schema-cli init
```

### Options

```bash
--config <path>   # Path to config.textproto (default: ./traildepot/config.textproto)
--output <dir>    # Output directory (default: ./schemas)
--verbose         # Output detailed logs
--help            # Display help
--version         # Display version
```

### Usage Examples

```bash
# Basic usage (recommended)
trailbase-schema-cli build

# Execute with detailed logs
trailbase-schema-cli build --verbose

# Extract schemas with custom paths
trailbase-schema-cli extract-schemas --config ./custom/config.textproto --output ./custom-schemas

# Generate types from existing schemas only
trailbase-schema-cli generate-types --output ./schemas
```

## 🗂️ Directory Structure

```
your-project/
├── traildepot/
│   └── config.textproto          # TrailBase configuration file
├── schemas/                      # Generated JSON schemas
│   ├── table-name-select.json
│   ├── table-name-insert.json
│   └── table-name-update.json
├── src/
│   └── types/
│       └── index.ts              # Generated TypeScript types
└── package.json
```

## ⚙️ Project Setup

### 1. Initial Setup

```bash
# Run at project root
trailbase-schema-cli init
```

This command automatically:

- Adds CLI scripts to `package.json`
- Adds necessary dev dependencies
- Adds generated files to `.gitignore`

### 2. package.json Scripts

After running the `init` command, the following scripts are added:

```json
{
  "scripts": {
    "schemas:extract": "trailbase-schema-cli extract-schemas",
    "schemas:types": "trailbase-schema-cli generate-types",
    "schemas:build": "trailbase-schema-cli build",
    "schemas:clean": "rm -rf schemas/ src/types/index.ts"
  }
}
```

### 3. Typical Workflow

```bash
# 1. Initial setup (one time only)
trailbase-schema-cli init

# 2. Generate schemas and types
npm run schemas:build

# 3. Use types in code
import { MyTableSelect, MyTableInsert } from './src/types';
```

## 🔧 Advanced Usage

### config.textproto Format

The CLI supports the following TrailBase config format:

```protobuf
record_apis: [
  {
    name: "AdministrativeDistricts"
    table_name: "administrative_districts"
  },
  {
    name: "RealEstateProperties"  
    table_name: "real_estate_properties"
  }
]
```

### Generated Types

Three types are generated for each table:

- `{TableName}Select`: Used for queries (all fields required)
- `{TableName}Insert`: Used for insertion (auto-generated fields optional)
- `{TableName}Update`: Used for updates (most fields optional)

Example:

```typescript
// Example of generated types
export interface AdministrativeDistrictsSelect {
  district_id: number;
  district_name: string;
  created_at: string;
  // ...
}

export interface AdministrativeDistrictsInsert {
  district_id?: number;  // Optional because it's auto-increment
  district_name: string;
  created_at?: string;   // Optional because it's auto-generated
  // ...
}
```

## 🛠️ Troubleshooting

### TrailBase CLI vs Docker

The CLI automatically selects the schema extraction method in the following order:

1. **TrailBase CLI**: If the `trail` command exists on the system
2. **Docker**: Uses the TrailBase Docker image

### Common Issues

1. **No tables found**: The `record_apis` section in `config.textproto` is missing or empty
2. **Schema extraction failed**: TrailBase service is not running or Docker permission issues
3. **Type generation failed**: Schema files are not valid JSON format

### 📏 Model Naming Convention Recommendations

**We recommend using PascalCase:**

✅ **Recommended** (PascalCase):

```
record_apis: [{
  name: "CsvMappings"          # ✅ PascalCase
  table_name: "CsvMappings"
  acl_world: [CREATE, READ, UPDATE, DELETE]
}]
```

❌ **Not recommended** (acronyms in uppercase):

```
record_apis: [{
  name: "CSVMappings"          # ❌ All uppercase acronyms
  table_name: "CSVMappings"
  acl_world: [CREATE, READ, UPDATE, DELETE]
}]
```

**Reason**:

- PascalCase converts cleanly to kebab-case: `CsvMappings` → `csv-mappings`
- Using all uppercase for acronyms can cause issues during conversion: `CSVMappings` → `c-s-v-mappings`

### Log Checking

```bash
# Diagnose issues with detailed logs
trailbase-schema-cli build --verbose
```

## 📈 Performance

- **Parallel Processing**: Extracts multiple schemas simultaneously
- **Smart Caching**: Skips regeneration of unchanged schemas
- **Optimized quicktype**: Optimized type conversion

## 🤝 Contributing

Please submit bug reports or feature requests through GitHub Issues.

## 📄 License

MIT License