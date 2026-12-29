#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/4322fb49f65c6f0c35e080483a9a68e93e463ea4dc139b06ffec2132ff12eec1/contract';
import endContract from '../../snapshots/4322fb49f65c6f0c35e080483a9a68e93e463ea4dc139b06ffec2132ff12eec1/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/dc3259178b3f44c3488a41b1a69a9e4c2cf77f84e08a3d22697b4fc40f05636c/contract';
import startContract from '../../snapshots/dc3259178b3f44c3488a41b1a69a9e4c2cf77f84e08a3d22697b4fc40f05636c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.enableRowLevelSecurity({ schema: 'public', table: 'Article' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'ContactSubmission' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'Project' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'Service' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'SiteSetting' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
