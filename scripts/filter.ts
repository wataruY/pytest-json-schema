// filepath: main.ts
import { readAll } from "jsr:@std/io@0.225.2/read-all";

export function transformSchema(schema: unknown): unknown {
  // If not an object or array, return as is
  if (typeof schema !== "object" || schema === null) {
    return schema;
  }

  // If array, recursively process each element
  if (Array.isArray(schema)) {
    return schema.map((item) => transformSchema(item));
  }

  // Object processing
  const newSchema: Record<string, unknown> = {};
  const originalSchema = schema as Record<string, unknown>;

  // Check if current object has 'type' and ('allOf' or 'anyOf')
  const hasType = Object.prototype.hasOwnProperty.call(originalSchema, "type");
  const hasAllOf = Object.prototype.hasOwnProperty.call(
    originalSchema,
    "allOf",
  );
  const hasAnyOf = Object.prototype.hasOwnProperty.call(
    originalSchema,
    "anyOf",
  );
  const hasOneOf = Object.prototype.hasOwnProperty.call(
    originalSchema,
    "oneOf",
  );
  const shouldRemoveType = hasType && (hasAllOf || hasAnyOf || hasOneOf);

  // Process each property of the object
  for (const key in originalSchema) {
    if (Object.prototype.hasOwnProperty.call(originalSchema, key)) {
      // Skip 'type' property if conditions match
      if (shouldRemoveType && key === "type") {
        continue;
      }
      // Process other properties recursively
      newSchema[key] = transformSchema(originalSchema[key]);
    }
  }

  return newSchema;
}

// Example when run directly with Deno
if (import.meta.main) {
  try {
    // Read entire JSON string from standard input
    const jsonString = await readAll(Deno.stdin)
      .then((buffer) => new TextDecoder().decode(buffer));

    if (!jsonString.trim()) {
      console.error("Error: No JSON provided from standard input.");
      Deno.exit(1);
    }

    const inputSchema = JSON.parse(jsonString);
    const transformed = transformSchema(inputSchema);
    console.log(JSON.stringify(transformed, null, 2)); // Output with indentation for readability
  } catch (e: unknown) {
    if (e instanceof Error) {
      console.error(`Error processing JSON: ${e.message}`);
    } else {
      console.error(
        `Unknown error occurred while processing JSON: ${String(e)}`,
      );
    }
    Deno.exit(1);
  }
}
