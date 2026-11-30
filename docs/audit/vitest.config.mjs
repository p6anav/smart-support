import {defineConfig} from 'vitest/config';
export default defineConfig({
 test:{environment:'jsdom',include:['frontend/out-tsc/spec/**/*.spec.js'],setupFiles:['./docs/audit/test-setup.mjs'],maxWorkers:1,fileParallelism:false,server:{deps:{inline:[/@angular\//]}}},
});
