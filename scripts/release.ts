const PACKAGES = [
  'core',
  'class-validator',
  'validators',
  'react',
  'ai',
  'nestjs',
];
const REGISTRY = 'https://registry.npmjs.org';
const NOT_FOUND = 404;

const isDryRun = process.argv.includes('--dry-run');

const isPublished = async (name: string, version: string): Promise<boolean> => {
  const response = await fetch(
    `${REGISTRY}/${encodeURIComponent(name)}/${version}`,
  );

  if (response.status === NOT_FOUND) {
    return false;
  }

  if (!response.ok) {
    throw new Error(`npm registry answered ${response.status} for ${name}`);
  }

  return true;
};

const publish = async (cwd: string): Promise<void> => {
  const flags = isDryRun ? ['--dry-run'] : [];
  const child = Bun.spawn(['bun', 'publish', '--access', 'public', ...flags], {
    cwd,
    stdio: ['inherit', 'inherit', 'inherit'],
  });
  const code = await child.exited;

  if (code !== 0) {
    throw new Error(`Publishing failed in ${cwd}`);
  }
};

for (const folder of PACKAGES) {
  const cwd = `${import.meta.dir}/../packages/${folder}`;
  const { name, version } = await Bun.file(`${cwd}/package.json`).json();
  const isDone = await isPublished(name, version);

  if (isDone) {
    process.stdout.write(`${name}@${version} is already on npm, skipped\n`);
    continue;
  }

  await publish(cwd);
}
