import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DEFAULT_SOURCE_DIR = path.resolve(ROOT_DIR, '..', 'midias_novas', 'originais_webp');
const OUTPUT_DIR = path.resolve(ROOT_DIR, 'src', 'assets', 'images', 'accommodation');

const VARIANTS = [
  { key: 'small', width: 600, height: 800, quality: 82 },
  { key: 'medium', width: 1080, height: 1440, quality: 85 },
  { key: 'large', width: 1800, height: 2400, quality: 88 },
];

const SUPPORTED_EXTENSIONS = new Set(['.webp', '.jpg', '.jpeg', '.png']);

function toSlug(filename) {
  const base = path.basename(filename, path.extname(filename));
  return base
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[_\s]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function resolveSourceDir() {
  const argIdx = process.argv.indexOf('--source');
  if (argIdx !== -1 && process.argv[argIdx + 1]) {
    return path.resolve(ROOT_DIR, process.argv[argIdx + 1]);
  }
  return DEFAULT_SOURCE_DIR;
}

async function main() {
  const sourceDir = await resolveSourceDir();

  try {
    const stat = await fs.stat(sourceDir);
    if (!stat.isDirectory()) {
      throw new Error(`Origem não é um diretório: ${sourceDir}`);
    }
  } catch (err) {
    console.error(`Erro ao acessar diretório de originais: ${sourceDir}`);
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }

  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const entries = await fs.readdir(sourceDir, { withFileTypes: true });
  const sourceFiles = entries
    .filter((entry) => entry.isFile() && SUPPORTED_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  if (sourceFiles.length === 0) {
    console.error(`Nenhuma imagem suportada encontrada em ${sourceDir}`);
    process.exit(1);
  }

  console.log(`Origem dos originais: ${sourceDir}`);
  console.log(`Destino otimizado:    ${OUTPUT_DIR}`);
  console.log(`Arquivos encontrados: ${sourceFiles.length}\n`);

  let totalOriginalBytes = 0;
  let totalSmallBytes = 0;
  let totalMediumBytes = 0;
  let totalLargeBytes = 0;

  const results = [];

  for (const fileName of sourceFiles) {
    const inputPath = path.join(sourceDir, fileName);
    const slug = toSlug(fileName);
    const fileStat = await fs.stat(inputPath);
    const inputSize = fileStat.size;
    totalOriginalBytes += inputSize;

    const image = sharp(inputPath, { failOn: 'error' });
    const meta = await image.metadata();

    const variantSizes = {};

    for (const variant of VARIANTS) {
      const outName = `${slug}-${variant.width}.webp`;
      const outPath = path.join(OUTPUT_DIR, outName);

      // Processa sempre a partir do arquivo original preservado:
      // - rotate() aplica eventual orientação EXIF antes de remover metadados
      // - toColorspace('srgb') garante perfil de cor web padrão
      // - resize(inside, withoutEnlargement, lanczos3) preserva proporção 3:4 sem corte/distorção
      // - sem withMetadata() para remover EXIF/GPS/metadados desnecessários
      await sharp(inputPath, { failOn: 'error' })
        .rotate()
        .toColorspace('srgb')
        .resize({
          width: variant.width,
          height: variant.height,
          fit: 'inside',
          withoutEnlargement: true,
          kernel: sharp.kernel.lanczos3,
        })
        .webp({
          quality: variant.quality,
          effort: 6,
          smartSubsample: true,
        })
        .toFile(outPath);

      const outStat = await fs.stat(outPath);
      const outMeta = await sharp(outPath).metadata();
      variantSizes[variant.key] = {
        file: outName,
        bytes: outStat.size,
        width: outMeta.width,
        height: outMeta.height,
      };
    }

    totalSmallBytes += variantSizes.small.bytes;
    totalMediumBytes += variantSizes.medium.bytes;
    totalLargeBytes += variantSizes.large.bytes;

    results.push({
      source: fileName,
      slug,
      originalWidth: meta.width,
      originalHeight: meta.height,
      orientation: meta.orientation ?? 'none',
      originalBytes: inputSize,
      variants: variantSizes,
    });

    console.log(
      `${slug.padEnd(16)} | orig ${meta.width}x${meta.height} (${formatMB(inputSize)}) -> ` +
        `600: ${formatKB(variantSizes.small.bytes)} | ` +
        `1080: ${formatKB(variantSizes.medium.bytes)} | ` +
        `1800: ${formatKB(variantSizes.large.bytes)}`,
    );
  }

  const totalOptimizedBytes = totalSmallBytes + totalMediumBytes + totalLargeBytes;
  const reductionPct = ((1 - totalOptimizedBytes / totalOriginalBytes) * 100).toFixed(2);

  console.log('\n--- Resumo ---');
  console.log(`Total originais (${results.length} arquivos): ${totalOriginalBytes} bytes (${formatMB(totalOriginalBytes)})`);
  console.log(`Total Small  (600x800):  ${totalSmallBytes} bytes (${formatMB(totalSmallBytes)})`);
  console.log(`Total Medium (1080x1440): ${totalMediumBytes} bytes (${formatMB(totalMediumBytes)})`);
  console.log(`Total Large  (1800x2400): ${totalLargeBytes} bytes (${formatMB(totalLargeBytes)})`);
  console.log(`Total otimizado (30 arquivos): ${totalOptimizedBytes} bytes (${formatMB(totalOptimizedBytes)})`);
  console.log(`Redução total em disco: ${reductionPct}%`);
}

main().catch((err) => {
  console.error('Erro ao otimizar imagens:', err);
  process.exit(1);
});
