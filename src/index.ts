// src/index.ts

import { setUser, readConfig } from './config';

const main = () => {
  console.log('Updating config to set current user...');

  // 1. Set the current user to my first name and write it to the config file.
  setUser('Tariq');

  // 2. Read the config file again to get the updated values.
  const newConfig = readConfig();

  // 3. Print the contents to the terminal.
  console.log('Config file updated successfully!');
  console.log('Current config:', newConfig);
};

main();
