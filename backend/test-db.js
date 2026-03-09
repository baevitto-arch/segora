const { execSync } = require('child_process');
const fs = require('fs');

try {
    const output = execSync('npx prisma db push --accept-data-loss', { encoding: 'utf-8' });
    fs.writeFileSync('log.txt', 'SUCCESS:\n' + output);
} catch (error) {
    fs.writeFileSync('log.txt', 'ERROR STDOUT:\n' + error.stdout + '\nERROR STDERR:\n' + error.stderr);
}
