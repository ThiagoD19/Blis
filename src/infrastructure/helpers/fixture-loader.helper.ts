import * as fs from 'fs';
import * as path from 'path';

export class FixtureLoaderHelper {
  static loadFixture<T = any>(providerName: string): T {
    const fixturePath = path.join(process.cwd(), 'fixtures', `${providerName}.json`);
    const data = fs.readFileSync(fixturePath, 'utf-8');
    return JSON.parse(data);
  }
}
