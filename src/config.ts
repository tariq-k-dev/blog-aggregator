// src/config.ts

import fs from 'fs';
import os from 'os';
import path from 'path';

// The Config type uses camelCase properties, as is conventional in TypeScript.
export type Config = {
  dbUrl: string;
  currentUserName?: string;
};

// A non-exported helper to get the full path to the config file.
// It uses os.homedir() to be system-agnostic.
const getConfigFilePath = (): string => {
  return path.join(os.homedir(), '.gatorconfig.json');
};

// A non-exported helper to validate the object parsed from JSON.
// JSON.parse returns `any`, need to ensure the object has the
// expected properties before using it.
const validateConfig = (rawConfig: any): Config => {
  if (!rawConfig || typeof rawConfig !== 'object') {
    throw new Error('Invalid config file: not an object');
  }

  if (typeof rawConfig.db_url !== 'string') {
    throw new Error(
      "Invalid config file: 'db_url' is missing or not a string"
    );
  }

  // We map from snake_case (in the file) to camelCase (in our code).
  const config: Config = {
    dbUrl: rawConfig.db_url,
  };

  // The current_user_name is optional, only add it if it exists.
  if (rawConfig.current_user_name) {
    config.currentUserName = rawConfig.current_user_name;
  }

  return config;
};

// A non-exported helper to write a Config object to the file.
const writeConfig = (cfg: Config): void => {
  const filePath = getConfigFilePath();

  // Before writing, we transform our camelCase properties back to snake_case
  // to match the JSON file's specified structure.
  const rawConfig = {
    db_url: cfg.dbUrl,
    current_user_name: cfg.currentUserName,
  };

  // JSON.stringify's third argument adds indentation for a "prettified" file.
  const jsonString = JSON.stringify(rawConfig, null, 2);
  fs.writeFileSync(filePath, jsonString, 'utf-8');
};

/**
 * Reads the gator config file from the user's home directory,
 * validates it, and returns it as a Config object.
 * @returns {Config} The validated configuration object.
 */
export const readConfig = (): Config => {
  const filePath = getConfigFilePath();
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const rawConfig = JSON.parse(fileContent);
    return validateConfig(rawConfig);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Config file is not valid JSON.');
    }
    // Re-throw other errors (e.g., file not found from readFileSync)
    throw error;
  }
};

/**
 * Updates the config file with the specified user name.
 * @param {string} username The name of the user to set as current.
 */
export const setUser = (username: string): void => {
  const config = readConfig();
  config.currentUserName = username;
  writeConfig(config);
};
