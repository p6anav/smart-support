import {defineConfig} from 'vitest/config';

export default defineConfig({
  resolve: {
    dedupe: ['@angular/core', '@angular/common', '@angular/compiler', '@angular/platform-browser', '@angular/forms', '@angular/router'],
    preserveSymlinks: true,
  },
  test: {
    isolate: true,
    maxWorkers: 1,
    fileParallelism: false,
    server: {deps: {inline: [/@angular\//]}},
  },
});
