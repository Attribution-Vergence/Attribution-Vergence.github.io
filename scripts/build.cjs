const { build } = require('./site.cjs');
try {
  console.log(`Static preview generated: ${build()}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
